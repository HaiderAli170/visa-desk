"use client";

import clsx from "clsx";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { COUNTRIES, type JobStatus } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

export const cn = clsx;

const STATUS_STYLE: Record<JobStatus, string> = {
  queued: "bg-ink-100 text-ink-600",
  watching: "bg-lagoon-50 text-lagoon-700 ring-1 ring-lagoon-100",
  slot_found: "bg-sun-100 text-sun-600",
  booking: "bg-ink-800 text-white",
  review: "bg-sun-100 text-sun-600 ring-1 ring-sun-400/40",
  booked: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  retrying: "bg-orange-50 text-orange-600",
  failed: "bg-coral-100 text-coral-600",
};

const DOT: Record<JobStatus, string> = {
  queued: "bg-ink-400",
  watching: "bg-lagoon-500",
  slot_found: "bg-sun-500",
  booking: "bg-lagoon-400",
  review: "bg-sun-500",
  booked: "bg-emerald-500",
  retrying: "bg-orange-500",
  failed: "bg-coral-500",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  const { t } = useI18n();
  const live = status === "watching" || status === "booking" || status === "slot_found";
  return (
    <motion.span
      key={status}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium", STATUS_STYLE[status])}
    >
      <span className="relative flex h-1.5 w-1.5">
        {live && <span className={cn("absolute inset-0 rounded-full animate-pulse-ring", DOT[status])} />}
        <span className={cn("relative h-1.5 w-1.5 rounded-full", DOT[status])} />
      </span>
      {t(`st.${status}` as never)}
    </motion.span>
  );
}

export function CountryChip({ code, showName = true }: { code: string; showName?: boolean }) {
  const { lang } = useI18n();
  const c = COUNTRIES.find((x) => x.code === code);
  if (!c) return null;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="text-base leading-none">{c.flag}</span>
      {showName && <span>{c.name[lang]}</span>}
    </span>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  const hues = ["from-lagoon-400 to-lagoon-700", "from-ink-500 to-ink-800", "from-sun-400 to-sun-600", "from-coral-500 to-ink-700", "from-emerald-400 to-lagoon-700"];
  const h = hues[name.length % hues.length];
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white", h)}
    >
      {initials}
    </span>
  );
}

export function CountUp({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => v.toFixed(decimals) + suffix);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, value, { duration: 1.2, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-lagoon-500" : "bg-ink-200")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow", on ? "right-0.5" : "left-0.5")} />
    </button>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 md:text-[28px]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
      </motion.div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
    >
      {children}
    </motion.div>
  );
}

export const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const } },
};

export function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

export function ago(ts: number, now: number, lang: "en" | "fr") {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return lang === "fr" ? `il y a ${s} s` : `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return lang === "fr" ? `il y a ${m} min` : `${m}m ago`;
  const h = Math.round(m / 60);
  return lang === "fr" ? `il y a ${h} h` : `${h}h ago`;
}

export function fmtDate(isoDate: string, lang: "en" | "fr") {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short" });
}

export function Button({ variant = "primary", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "dark" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-50",
        variant === "primary" && "bg-lagoon-500 text-white shadow-[0_8px_20px_-8px_rgb(120_148_118/0.7)] hover:bg-lagoon-600",
        variant === "dark" && "bg-ink-900 text-white hover:bg-ink-800",
        variant === "outline" && "border border-ink-200 bg-white text-ink-700 hover:border-ink-300 hover:bg-ink-50",
        variant === "ghost" && "text-ink-600 hover:bg-ink-100",
        className,
      )}
    />
  );
}

/** Section that fades and lifts in when scrolled into view. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.section
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.section>
  );
}
