"use client";

import type { LucideIcon } from "lucide-react";
import { motion, type TargetAndTransition, type Variants } from "motion/react";
import clsx from "clsx";

/**
 * Animated SVG icons built on Lucide (crisp, stroke-based SVG icons).
 * - `draw`: strokes draw themselves in on mount (CSS stroke-dash animation, see globals.css).
 * - `hover`: motion preset that plays when this icon OR any parent with whileHover="hover" is hovered.
 * - `loop`: continuous ambient animation for live indicators.
 */
export type IconMotion = "bounce" | "spin" | "ring" | "wiggle" | "pop" | "float" | "tilt" | "none";

const HOVER: Record<IconMotion, TargetAndTransition> = {
  bounce: { y: [0, -4, 0, -2, 0], transition: { duration: 0.6 } },
  spin: { rotate: 180, transition: { type: "spring", stiffness: 200, damping: 12 } },
  ring: { rotate: [0, -18, 16, -12, 8, -4, 0], transition: { duration: 0.7 } },
  wiggle: { x: [0, -2, 2, -2, 2, 0], transition: { duration: 0.45 } },
  pop: { scale: [1, 1.25, 0.95, 1.08, 1], transition: { duration: 0.55 } },
  float: { y: -3, transition: { type: "spring", stiffness: 300, damping: 10 } },
  tilt: { rotate: -12, scale: 1.1, transition: { type: "spring", stiffness: 400, damping: 12 } },
  none: {},
};

const LOOP: Partial<Record<IconMotion, TargetAndTransition>> = {
  ring: { rotate: [0, -14, 12, -8, 6, 0, 0, 0, 0], transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } },
  spin: { rotate: 360, transition: { duration: 3, repeat: Infinity, ease: "linear" } },
  float: { y: [0, -2.5, 0], transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" } },
  pop: { scale: [1, 1.12, 1], transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } },
};

export function AnimIcon({
  icon: Icon,
  className,
  hover = "bounce",
  loop,
  draw = true,
  delay = 0,
  strokeWidth = 1.8,
}: {
  icon: LucideIcon;
  className?: string;
  hover?: IconMotion;
  loop?: IconMotion;
  draw?: boolean;
  delay?: number;
  strokeWidth?: number;
}) {
  const variants: Variants = { rest: {}, hover: HOVER[hover] };
  return (
    <motion.span
      className="relative inline-flex"
      variants={variants}
      initial="rest"
      animate={loop ? LOOP[loop] : undefined}
      whileHover="hover"
      style={{ transformOrigin: hover === "ring" || loop === "ring" ? "50% 10%" : "50% 50%" }}
    >
      <Icon className={clsx(className, draw && "icon-draw")} strokeWidth={strokeWidth} style={draw ? ({ "--draw-delay": `${delay}s` } as React.CSSProperties) : undefined} />
    </motion.span>
  );
}

/** Bespoke animated check: circle and tick draw in sequence. */
export function AnimatedCheck({ className = "h-5 w-5", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <motion.circle cx="12" cy="12" r="10" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} />
      <motion.path d="m8 12.5 2.8 2.8L16.5 9.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 0.4, ease: "easeOut" }} />
    </svg>
  );
}

/** Bespoke animated radar: rotating sweep with pinging blips. */
export function AnimatedRadar({ className = "h-12 w-12", running = true }: { className?: string; running?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <defs>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0e79b2" stopOpacity="0" />
          <stop offset="1" stopColor="#0e79b2" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="none" stroke="#fbfef9" />
      <circle cx="24" cy="24" r="14" fill="none" stroke="#fbfef9" />
      <circle cx="24" cy="24" r="6" fill="none" stroke="#fbfef9" />
      <path d="M24 2v44M2 24h44" stroke="#fbfef9" />
      {running && (
        <motion.path
          d="M24 24 L24 2 A22 22 0 0 1 43 13 Z"
          fill="url(#sweep)"
          style={{ originX: "24px", originY: "24px" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />
      )}
      {[
        [33, 14, 0.2],
        [15, 31, 1.1],
        [35, 33, 1.9],
      ].map(([x, y, d]) => (
        <motion.circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="2"
          fill="#0e79b2"
          initial={{ opacity: 0, scale: 0 }}
          animate={running ? { opacity: [0, 1, 0], scale: [0, 1.4, 0.6] } : { opacity: 0.3 }}
          transition={{ duration: 2.6, repeat: Infinity, delay: d }}
        />
      ))}
      <circle cx="24" cy="24" r="2.5" fill="#0e79b2" />
    </svg>
  );
}
