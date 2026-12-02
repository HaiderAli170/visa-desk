"use client";

import { AnimatePresence, motion } from "motion/react";
import { Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedRadar } from "@/components/anim-icon";
import { SlotsAreaChart } from "@/components/charts";
import { Avatar, PageHeader, StatusBadge, ago, cn, fmtDate } from "@/components/ui";
import { CENTERS, COUNTRIES, availability, type CenterId } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useNow, useSim } from "@/lib/sim";

const DOW = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], fr: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"] };

export default function SlotsPage() {
  const { t, lang } = useI18n();
  const { state, clientOf } = useSim();
  const now = useNow(1000);
  const [country, setCountry] = useState("NLD");
  const [center, setCenter] = useState<CenterId>("ALG");
  const [day, setDay] = useState<string | null>(null);

  const tick = Math.floor(state.checks / 5);
  const days = useMemo(() => availability(center, 35, tick), [center, tick]);
  const firstDow = new Date(days[0].date + "T00:00:00").getDay();
  const totals = useMemo(() => Object.fromEntries(CENTERS.map((c) => [c.id, availability(c.id, 35, tick).reduce((s, d) => s + Math.max(0, d.slots), 0)])), [tick]);

  const matching = state.jobs
    .filter((j) => clientOf(j.clientId)?.center === center && ["watching", "slot_found", "review", "booking", "retrying"].includes(j.status))
    .filter((j) => {
      if (!day) return true;
      const c = clientOf(j.clientId)!;
      return c.earliest <= day && c.latest >= day;
    });

  const c = COUNTRIES.find((x) => x.code === country)!;
  const locked = c.status !== "active";

  return (
    <div>
      <PageHeader title={t("sl.title")} sub={t("sl.sub")}>
        <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs text-ink-500 ring-1 ring-ink-100">
          {t("sl.interval")}: <b className="text-ink-800">{state.settings.intervalSec}s</b>
        </span>
      </PageHeader>

      {/* Countries */}
      <div className="scrollbar-thin -mx-4 mb-6 overflow-x-auto px-4 md:-mx-8 md:px-8">
        <div className="flex gap-2">
          {COUNTRIES.map((x) => (
            <button
              key={x.code}
              onClick={() => setCountry(x.code)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm transition",
                country === x.code ? "text-white" : "bg-white text-ink-600 ring-1 ring-ink-100 hover:ring-ink-200",
                x.status === "waitlist" && country !== x.code && "opacity-50",
              )}
            >
              {country === x.code && <motion.span layoutId="country-pill" className="absolute inset-0 rounded-xl bg-ink-900" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative text-lg leading-none">{x.flag}</span>
              <span className="relative">{x.name[lang]}</span>
              {x.status === "active" && <span className="relative h-1.5 w-1.5 rounded-full bg-lagoon-400" />}
              {x.status !== "active" && <Lock className="relative h-3 w-3 opacity-50" />}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {locked ? (
          <motion.div key="locked" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card flex flex-col items-center px-6 py-20 text-center">
            <span className="text-6xl">{c.flag}</span>
            <h2 className="mt-4 text-xl font-semibold">{c.name[lang]}</h2>
            <p className="mt-2 max-w-md text-sm text-ink-500">
              {c.status === "waitlist"
                ? lang === "fr"
                  ? "Ce pays fonctionne par liste d'attente : la surveillance automatique n'est pas prévue."
                  : "This country runs on a waitlist, so automated monitoring is not planned."
                : lang === "fr"
                  ? "Prévu après la version 1. La structure est déjà prête pour l'ajouter."
                  : "Planned after version one. The structure is ready to add it."}
            </p>
            <span className={cn("mt-5 rounded-full px-3 py-1 text-xs font-medium", c.status === "waitlist" ? "bg-ink-100 text-ink-500" : "bg-sun-100 text-sun-600")}>
              {c.status === "waitlist" ? t("common.waitlist") : t("common.soon")}
            </span>
          </motion.div>
        ) : (
          <motion.div key="active" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Centres */}
            <div className="grid gap-4 md:grid-cols-3">
              {CENTERS.map((x) => {
                const active = center === x.id;
                return (
                  <motion.button
                    key={x.id}
                    whileHover={{ y: -3 }}
                    onClick={() => {
                      setCenter(x.id);
                      setDay(null);
                    }}
                    className={cn("card relative overflow-hidden p-5 text-left transition", active && "ring-2 ring-lagoon-400")}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-ink-400">{lang === "fr" ? "Centre" : "Centre"} · {x.id}</p>
                        <p className="text-lg font-semibold">{x.name}</p>
                      </div>
                      <AnimatedRadar className="h-12 w-12" running={state.running} />
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-3xl font-semibold leading-none">{totals[x.id]}</p>
                        <p className="mt-1 text-xs text-ink-500">
                          {t("sl.open")} · {t("sl.next").toLowerCase()}
                        </p>
                      </div>
                      <p className="text-[11px] text-ink-400">
                        {t("sl.lastCheck")}
                        <br />
                        <span className="font-medium text-ink-600">{ago(state.lastCheck[x.id], now, lang)}</span>
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              {/* Calendar */}
              <section className="card p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">
                    {CENTERS.find((x) => x.id === center)?.name} · {t("sl.next")}
                  </h2>
                  <div className="flex items-center gap-3 text-[11px] text-ink-500">
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded bg-ink-50 ring-1 ring-ink-100" /> {t("sl.none")}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded bg-lagoon-100" /> 1–2
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded bg-lagoon-500" /> 3+
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {DOW[lang].map((d) => (
                    <span key={d} className="pb-1 text-[11px] font-medium text-ink-400">
                      {d}
                    </span>
                  ))}
                  {Array.from({ length: firstDow }).map((_, i) => (
                    <span key={`e${i}`} />
                  ))}
                  {days.map((d, i) => {
                    const closed = d.slots < 0;
                    const sel = day === d.date;
                    return (
                      <motion.button
                        key={d.date}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.012 }}
                        whileHover={!closed ? { scale: 1.06 } : undefined}
                        disabled={closed}
                        onClick={() => setDay(sel ? null : d.date)}
                        className={cn(
                          "relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition-colors sm:aspect-[1.2]",
                          closed && "cursor-not-allowed bg-[repeating-linear-gradient(135deg,var(--color-ink-50),var(--color-ink-50)_4px,white_4px,white_8px)] text-ink-300",
                          !closed && d.slots === 0 && "bg-ink-50 text-ink-500 ring-1 ring-ink-100",
                          !closed && d.slots > 0 && d.slots < 3 && "bg-lagoon-100 text-lagoon-700",
                          !closed && d.slots >= 3 && "bg-lagoon-500 text-white shadow-[0_6px_16px_-6px_rgb(120_148_118/0.8)]",
                          sel && "ring-2 ring-ink-900 ring-offset-2",
                        )}
                      >
                        <span className="font-semibold">{Number(d.date.slice(8))}</span>
                        {!closed && d.slots > 0 && <span className="text-[10px] opacity-80">{d.slots}</span>}
                      </motion.button>
                    );
                  })}
                </div>
                <p className="mt-4 text-[11px] text-ink-400">
                  {lang === "fr" ? "Hachuré : centre fermé (vendredi et samedi)." : "Striped: centre closed (Friday and Saturday)."}
                </p>
              </section>

              <div className="grid content-start gap-6">
              <section className="card p-5">
                <h2 className="mb-2 font-semibold">{lang === "fr" ? "Créneaux libres par jour" : "Open slots per day"}</h2>
                <SlotsAreaChart data={days.filter((d) => d.slots >= 0).map((d) => ({ d: fmtDate(d.date, lang), v: d.slots }))} label={t("sl.open")} />
              </section>
              {/* Matching clients */}
              <section className="card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">{t("sl.matching")}</h2>
                  {day && (
                    <button onClick={() => setDay(null)} className="rounded-full bg-ink-900 px-2.5 py-1 text-[11px] text-white">
                      {fmtDate(day, lang)} ✕
                    </button>
                  )}
                </div>
                <ul className="grid gap-2">
                  <AnimatePresence initial={false}>
                    {matching.length === 0 && (
                      <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-ink-50 p-6 text-center text-sm text-ink-400">
                        {lang === "fr" ? "Aucun client pour ce filtre." : "No clients for this filter."}
                      </motion.li>
                    )}
                    {matching.map((j) => {
                      const cl = clientOf(j.clientId)!;
                      return (
                        <motion.li key={j.id} layout initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3">
                          <Avatar name={cl.name} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{cl.name}</p>
                            <p className="text-[11px] text-ink-500">
                              {fmtDate(cl.earliest, lang)} → {fmtDate(cl.latest, lang)}
                            </p>
                          </div>
                          <StatusBadge status={j.status} />
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </section>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
