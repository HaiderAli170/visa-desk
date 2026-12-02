"use client";

/**
 * Motion effects for the landing page, in the style of modern "motion sites":
 * line-masked text reveals, self-drawing line art, 3D tilt cards, a 3D product
 * preview that flattens on scroll, magnetic buttons and an infinite marquee.
 * Built from scratch with GSAP (SplitText, ScrollTrigger) and Motion.
 */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import clsx from "clsx";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Text that reveals line by line from behind a mask. */
export function SplitLines({
  as: Tag = "p",
  children,
  className,
  delay = 0,
  onScroll = true,
  by = "lines",
  gradient,
}: {
  gradient?: [string, string];
  as?: "h1" | "h2" | "h3" | "p" | "span";
  children: React.ReactNode;
  className?: string;
  delay?: number;
  onScroll?: boolean;
  by?: "lines" | "words" | "chars";
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(ref.current!, { type: by === "chars" ? "words,chars" : by === "words" ? "words" : "lines", mask: by === "chars" ? "words" : by, linesClass: "split-line" });
        const targets = by === "chars" ? split.chars : by === "words" ? split.words : split.lines;
        if (gradient) {
          const mix = gsap.utils.interpolate(gradient[0], gradient[1]);
          targets.forEach((el, i) => ((el as HTMLElement).style.color = mix(i / Math.max(1, targets.length - 1))));
        }
        gsap.from(targets, {
          yPercent: 110,
          rotate: by === "lines" ? 2 : 0,
          opacity: by === "chars" ? 0 : 1,
          duration: by === "chars" ? 0.7 : 1.05,
          ease: "expo.out",
          stagger: by === "chars" ? 0.018 : by === "words" ? 0.05 : 0.1,
          delay,
          scrollTrigger: onScroll ? { trigger: ref.current, start: "top 88%" } : undefined,
        });
        return () => split.revert();
      });
      // Reduced motion: still apply the gradient colours.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (!gradient || !ref.current) return;
        const split = SplitText.create(ref.current, { type: "chars" });
        const mix = gsap.utils.interpolate(gradient[0], gradient[1]);
        split.chars.forEach((el, i) => ((el as HTMLElement).style.color = mix(i / Math.max(1, split.chars.length - 1))));
        return () => split.revert();
      });
    },
    { scope: ref, dependencies: [children], revertOnUpdate: true },
  );
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}

/** Flowing line-art background: wavy strokes that draw in, then drift forever. */
export function FlowLines({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const paths = gsap.utils.toArray<SVGPathElement>(".flow-path");
        paths.forEach((p, i) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(p, { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut", delay: 0.15 * i });
        });
        gsap.to(".flow-group", { x: -60, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    },
    { scope: ref },
  );
  const lines = Array.from({ length: 9 }, (_, i) => {
    const y = 120 + i * 46;
    const a = 40 + i * 6;
    return `M-100 ${y} C 200 ${y - a}, 420 ${y + a}, 720 ${y} S 1240 ${y - a}, 1600 ${y + a / 2}`;
  });
  return (
    <svg ref={ref} viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className={clsx("pointer-events-none", className)} aria-hidden>
      <defs>
        <linearGradient id="flow" x1="0" x2="1">
          <stop offset="0" stopColor="#fbf6ef" stopOpacity="0" />
          <stop offset="0.35" stopColor="#a1a1a3" />
          <stop offset="0.7" stopColor="#a1a1a3" />
          <stop offset="1" stopColor="#fbf6ef" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="flow-group">
        {lines.map((d, i) => (
          <path key={i} className="flow-path" d={d} fill="none" stroke="url(#flow)" strokeWidth={i % 3 === 0 ? 1.6 : 1} opacity={0.35 + (i % 3) * 0.15} />
        ))}
      </g>
    </svg>
  );
}

/** Card that tilts in 3D toward the cursor, with a soft moving glare. */
export function TiltCard({ children, className, max = 10 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [max, -max]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), { stiffness: 200, damping: 18 });
  const gx = useTransform(mx, (v) => `${v * 100}%`);
  const gy = useTransform(my, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgb(255 255 255 / 0.55), transparent 45%)`;
  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className={clsx("relative h-full", className)}
      >
        {children}
        <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

/** Button that is gently pulled toward the cursor. */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 250, damping: 15 });
  const y = useSpring(0, { stiffness: 250, damping: 15 });
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className="inline-flex"
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function Marquee({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]", className)}>
      <div className="marquee flex w-max gap-4">
        {children}
        {children}
      </div>
    </div>
  );
}

/** Animated underline that draws under a word like a hand-drawn stroke. */
export function DrawnUnderline({ className, delay = 1 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" className={clsx("pointer-events-none absolute -bottom-2 left-0 h-4 w-full", className)} aria-hidden>
      <motion.path
        d="M3 14 C 60 4, 140 4, 200 10 S 280 16, 297 6"
        fill="none"
        stroke="#7d7d80"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay, duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}
