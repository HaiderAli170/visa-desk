"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { cn } from "./ui";

const SPRING = { type: "spring", stiffness: 380, damping: 34, mass: 0.8 } as const;

type NavLink = { href: string; label: string };

/**
 * Landing-page navbar.
 * - Full-width and transparent at the top; morphs into a floating pill once you scroll.
 * - Hides while scrolling down, slides back when scrolling up.
 * - Hover highlight glides between links; the section in view gets an active dot.
 * - Thin progress bar shows how far down the page you are.
 */
export function LandingNav({ links, cta, ctaHref, right }: { links: NavLink[]; cta: string; ctaHref: string; right?: React.ReactNode }) {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 320 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  // Track which section is on screen.
  useEffect(() => {
    const els = links.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [links]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-3"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={SPRING}
      >
        <motion.div
          layout
          transition={SPRING}
          className={cn(
            "relative flex w-full items-center justify-between overflow-hidden",
            scrolled ? "mt-3 max-w-4xl rounded-full bg-white py-2 pl-4 pr-2 ring-1 ring-sky-200" : "mt-0 max-w-7xl rounded-none bg-transparent px-5 py-5 md:px-8",
          )}
        >
          <motion.div layout="position" transition={SPRING}>
            <Link href="/" aria-label="Home" className="block">
              <motion.span className="block origin-left" animate={{ scale: scrolled ? 0.88 : 1 }} transition={SPRING}>
                <Logo />
              </motion.span>
            </Link>
          </motion.div>

          <motion.nav layout="position" transition={SPRING} className="hidden items-center md:flex" onMouseLeave={() => setHover(null)}>
            {links.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                onMouseEnter={() => setHover(l.href)}
                className={cn("relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200", hover === l.href ? "text-white" : "text-ink-900")}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING, delay: 0.15 + i * 0.06 }}
              >
                {hover === l.href && <motion.span layoutId="landing-nav-hover" className="absolute inset-0 rounded-full bg-sky-300" transition={SPRING} />}
                <span className="relative">{l.label}</span>
                {active === l.href && hover !== l.href && (
                  <motion.span layoutId="landing-nav-active" className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sky-300" transition={SPRING} />
                )}
              </motion.a>
            ))}
          </motion.nav>

          <motion.div layout="position" transition={SPRING} className="flex items-center gap-2">
            {right}
            <Link href={ctaHref} className="group hidden items-center gap-1.5 overflow-hidden rounded-full bg-sky-300 py-2 pl-4 pr-3 text-sm font-medium text-white sm:inline-flex">
              <span>{cta}</span>
              <span className="relative inline-flex h-4 w-4 overflow-hidden">
                <ArrowRight className="absolute h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-5" />
                <ArrowRight className="absolute h-4 w-4 -translate-x-5 transition-transform duration-300 ease-out group-hover:translate-x-0" />
              </span>
            </Link>
            <button onClick={() => setOpen((o) => !o)} className="rounded-full p-2 text-ink-900 ring-1 ring-sky-200 md:hidden" aria-label={open ? "Close menu" : "Open menu"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={open ? "x" : "m"} className="block" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.div>

          <motion.span className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-sky-300" style={{ scaleX: progress, opacity: scrolled ? 1 : 0 }} />
        </motion.div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-x-3 top-20 z-40 rounded-3xl bg-white p-3 ring-1 ring-sky-200 md:hidden"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={SPRING}
          >
            {links.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-4 py-3 text-base font-medium text-ink-900 hover:bg-cream"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING, delay: 0.04 * i }}
              >
                {l.label}
              </motion.a>
            ))}
            <Link href={ctaHref} className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-sky-300 px-4 py-3 text-sm font-medium text-white">
              {cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
