"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Building2, CalendarCheck2, Check, Clock4, Radar, Timer, UserPlus, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { AnimIcon, AnimatedRadar, type IconMotion } from "@/components/anim-icon";
import { CHART, ChecksAreaChart, DonutChart, Sparkline, WeeklyBarChart } from "@/components/charts";
import { Avatar, Button, CountUp, CountryChip, PageHeader, Reveal, StatusBadge, Stagger, ago, cn, fmtDate, item } from "@/components/ui";
import { CENTERS, HOURLY_CHECKS, VISA_TYPES, WEEKLY_BOOKED, type JobStatus } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useNow, useSim } from "@/lib/sim";

function Kpi({
  icon,
  motionKind,
  label,
  value,
  decimals,
  suffix,
  delta,
  tone,
  color,
  spark,
  id,
}: {
  icon: LucideIcon;
  motionKind: IconMotion;
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  delta: string;
  tone: string;
  color: string;
  spark: number[];
  id: string;
}) {
  return (
    <motion.div variants={item} whileHover="hover" className="card group relative overflow-hidden p-5">
      <motion.div
        className={cn("absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40", tone)}
        variants={{ hover: { scale: 1.3 } }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
      />
      <div className="relative flex items-start justify-between">
        <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-lg", tone)}>
          <AnimIcon icon={icon} hover={motionKind} className="h-5 w-5" strokeWidth={2} />
        </span>
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">{delta}</span>
      </div>
      <p className="relative mt-4 text-[28px] font-semibold leading-none tracking-tight text-ink-900">
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </p>
      <p className="relative mt-1.5 text-xs text-ink-500">{label}</p>
      <div className="relative -mx-5 -mb-5 mt-3">
        <Sparkline data={spark} color={color} id={id} />
      </div>
    </motion.div>
  );
}

const STATUS_COLORS: Record<JobStatus, string> = {
  queued: "#bcc0b2",
  watching: CHART.lagoon,
  slot_found: CHART.sun,
  review: "#e3c7a8",
  booking: CHART.ink,
  retrying: "#c4875a",
  booked: CHART.emerald,
  failed: CHART.coral,
};

export default function Overview() {
  const { t, lang } = useI18n();
  const { state, approve, clientOf } = useSim();
  const now = useNow(1000);

  const inQueue = state.jobs.filter((j) => !["booked", "failed"].includes(j.status)).length;
  const booked = state.jobs.filter((j) => j.status === "booked").length + 41;
  const review = state.jobs.filter((j) => j.status === "review");
  const upcoming = state.jobs
    .filter((j) => ["queued", "watching", "slot_found", "booking", "retrying"].includes(j.status))
    .sort((a, b) => (clientOf(a.clientId)?.priority === "urgent" ? -1 : 0) - (clientOf(b.clientId)?.priority === "urgent" ? -1 : 0))
    .slice(0, 5);

  // Live: the current hour grows with every simulated check.
  const hourly = HOURLY_CHECKS.map((v, i) => ({ h: `${String(i).padStart(2, "0")}h`, v: i === 13 ? v + (state.checks - 1284) : v }));

  const statusCounts = (Object.keys(STATUS_COLORS) as JobStatus[])
    .map((s) => ({ name: t(`st.${s}` as never), value: state.jobs.filter((j) => j.status === s).length, color: STATUS_COLORS[s], key: s }))
    .filter((d) => d.value > 0);

  const week = WEEKLY_BOOKED.map((w) => ({ ...w, d: lang === "fr" ? { Sun: "Dim", Mon: "Lun", Tue: "Mar", Wed: "Mer", Thu: "Jeu", Fri: "Ven", Sat: "Sam" }[w.d]! : w.d }));

  return (
    <div>
      <PageHeader title={t("ov.hello")} sub={t("ov.sub")}>
        <Link href="/dashboard/clients">
          <motion.span whileHover="hover" className="inline-flex">
            <Button>
              <AnimIcon icon={UserPlus} hover="pop" className="h-4 w-4" strokeWidth={2.2} /> {t("common.add")}
            </Button>
          </motion.span>
        </Link>
      </PageHeader>

      <Stagger className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi id="q" icon={Users} motionKind="bounce" label={t("ov.kpi.queue")} value={inQueue} delta="+3" tone="bg-ink-800" color={CHART.inkMid} spark={[4, 6, 5, 8, 7, 9, 8, 10, inQueue]} />
        <Kpi id="b" icon={CalendarCheck2} motionKind="pop" label={t("ov.kpi.booked")} value={booked} delta="+18%" tone="bg-lagoon-500" color={CHART.lagoon} spark={[22, 26, 25, 31, 34, 33, 39, booked]} />
        <Kpi id="s" icon={Radar} motionKind="spin" label={t("ov.kpi.slots")} value={state.slotsSeen} delta="live" tone="bg-sun-500" color={CHART.sun} spark={[8, 12, 9, 15, 22, 18, 27, state.slotsSeen]} />
        <Kpi id="t" icon={Timer} motionKind="ring" label={t("ov.kpi.speed")} value={2.4} decimals={1} suffix=" s" delta="-0.6 s" tone="bg-coral-500" color={CHART.coral} spark={[4.1, 3.8, 3.6, 3.1, 3, 2.8, 2.6, 2.4]} />
      </Stagger>

      <AnimatePresence>
        {review.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 24 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="sheen overflow-hidden rounded-2xl border border-sun-400/40 bg-gradient-to-r from-sun-100 to-white"
          >
            <div className="p-4">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900">
                <AnimIcon icon={Clock4} loop="ring" hover="ring" className="h-4 w-4 text-sun-600" /> {t("ov.reviewTitle")} ·{" "}
                <motion.span key={review.length} initial={{ scale: 1.6, color: "#a5734a" }} animate={{ scale: 1, color: "#272a24" }}>
                  {review.length}
                </motion.span>
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {review.slice(0, 4).map((j) => {
                    const c = clientOf(j.clientId);
                    if (!c) return null;
                    return (
                      <motion.div
                        key={j.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, x: 60, transition: { duration: 0.3 } }}
                        className="relative z-10 flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm"
                      >
                        <Avatar name={c.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{c.name}</p>
                          <p className="text-xs text-ink-500">
                            {CENTERS.find((x) => x.id === c.center)?.name} · {j.slot && `${fmtDate(j.slot.date, lang)} ${j.slot.time}`}
                          </p>
                        </div>
                        <motion.span whileHover="hover">
                          <Button className="px-3 py-2 text-xs" onClick={() => approve(j.id)}>
                            <AnimIcon icon={Check} hover="pop" className="h-3.5 w-3.5" strokeWidth={2.6} /> {t("common.approve")}
                          </Button>
                        </motion.span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Reveal className="card p-5">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">{t("ov.activity")}</h2>
                <p className="text-xs text-ink-400">
                  <motion.span key={state.checks} initial={{ color: "#789476" }} animate={{ color: "#9a9f8f" }} transition={{ duration: 1.2 }}>
                    {state.checks.toLocaleString()}
                  </motion.span>{" "}
                  {lang === "fr" ? "vérifications aujourd'hui" : "checks today"}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-lagoon-50 px-2.5 py-1 text-[11px] font-medium text-lagoon-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lagoon-500" /> {t("common.live")}
              </span>
            </div>
            <ChecksAreaChart data={hourly} unit={lang === "fr" ? "vérif." : "checks"} />
          </Reveal>

          <Reveal className="card p-5" delay={0.05}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">{t("ov.queuePreview")}</h2>
              <Link href="/dashboard/queue" className="group flex items-center gap-1 text-xs font-medium text-lagoon-600">
                {t("common.viewAll")} <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="divide-y divide-ink-100">
              <AnimatePresence initial={false} mode="popLayout">
                {upcoming.map((j) => {
                  const c = clientOf(j.clientId)!;
                  return (
                    <motion.li
                      key={j.id}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-300 hover:bg-ink-50"
                    >
                      <Avatar name={c.name} />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 truncate text-sm font-medium">
                          {c.name}
                          {c.priority === "urgent" && <span className="rounded bg-coral-100 px-1.5 py-0.5 text-[10px] font-semibold text-coral-600">{t("cl.urgent")}</span>}
                        </p>
                        <p className="truncate text-xs text-ink-500">
                          <CountryChip code={c.country} showName={false} /> {VISA_TYPES.find((v) => v.id === c.visaType)?.[lang]} · {CENTERS.find((x) => x.id === c.center)?.name}
                        </p>
                      </div>
                      <StatusBadge status={j.status} />
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </Reveal>
        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Reveal className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="flex items-center gap-2.5 font-semibold">
                <AnimatedRadar className="h-7 w-7" running={state.running} />
                {t("ov.feed")}
              </h2>
              <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] text-ink-500">🇳🇱 NLD</span>
            </div>
            <ul className="scrollbar-thin max-h-[300px] overflow-y-auto px-3 py-2">
              <AnimatePresence initial={false}>
                {state.feed.slice(0, 8).map((f) => (
                  <motion.li
                    key={f.id}
                    layout
                    initial={{ opacity: 0, y: -16, backgroundColor: "rgb(223 230 218)" }}
                    animate={{ opacity: 1, y: 0, backgroundColor: "rgb(255 255 255 / 0)" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-3 rounded-xl px-2 py-2.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-ink-900 text-white">
                      <span className="text-sm font-semibold leading-none">{f.count}</span>
                      <span className="text-[9px] text-ink-300">{lang === "fr" ? "libres" : "open"}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {CENTERS.find((c) => c.id === f.center)?.name} · {fmtDate(f.date, lang)}
                      </p>
                      <p className="truncate text-xs text-ink-500">{f.matched ? `→ ${f.matched}` : lang === "fr" ? "Aucun client compatible" : "No matching client"}</p>
                    </div>
                    <span className="text-[11px] text-ink-400">{ago(f.ts, now, lang)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Reveal>

          <Reveal className="card p-5" delay={0.05}>
            <h2 className="font-semibold">{lang === "fr" ? "Statut des tâches" : "Job status"}</h2>
            <div className="mt-2 grid grid-cols-[1fr_1fr] items-center gap-2">
              <DonutChart data={statusCounts} center={state.jobs.length} sub={lang === "fr" ? "tâches" : "jobs"} />
              <ul className="grid gap-1.5 text-xs">
                {statusCounts.map((s) => (
                  <motion.li layout key={s.key} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                    <span className="flex-1 text-ink-600">{s.name}</span>
                    <span className="font-semibold text-ink-900">{s.value}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="card p-5" delay={0.1}>
            <h2 className="mb-4 font-semibold">{t("ov.centers")}</h2>
            <div className="grid gap-3">
              {CENTERS.map((c, i) => (
                <motion.div whileHover="hover" key={c.id} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5 transition-colors duration-300 hover:bg-lagoon-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink-700 ring-1 ring-ink-100">
                    <AnimIcon icon={Building2} hover="bounce" className="h-4 w-4" delay={i * 0.15} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-[11px] text-ink-400">
                      {t("sl.lastCheck")} {ago(state.lastCheck[c.id], now, lang)}
                    </p>
                  </div>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-500" />
                    <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                </motion.div>
              ))}
            </div>
          </Reveal>

          <Reveal className="card p-5" delay={0.15}>
            <h2 className="mb-2 font-semibold">{t("ov.weekly")}</h2>
            <WeeklyBarChart data={week} highlight={week[3].d} />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
