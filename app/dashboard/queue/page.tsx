"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, RotateCcw, Users } from "lucide-react";
import { Avatar, Button, PageHeader, StatusBadge, ago, cn, fmtDate } from "@/components/ui";
import { CENTERS, VISA_TYPES, type JobStatus } from "@/lib/data";
import { useI18n, type DictKey } from "@/lib/i18n";
import { useNow, useSim } from "@/lib/sim";

const COLUMNS: { key: string; title: DictKey; statuses: JobStatus[]; accent: string }[] = [
  { key: "q", title: "st.queued", statuses: ["queued"], accent: "bg-ink-400" },
  { key: "w", title: "st.watching", statuses: ["watching"], accent: "bg-lagoon-500" },
  { key: "r", title: "st.review", statuses: ["slot_found", "review"], accent: "bg-sun-500" },
  { key: "b", title: "st.booking", statuses: ["booking", "retrying"], accent: "bg-ink-800" },
  { key: "d", title: "st.booked", statuses: ["booked"], accent: "bg-emerald-500" },
  { key: "f", title: "st.failed", statuses: ["failed"], accent: "bg-coral-500" },
];

export default function QueuePage() {
  const { t, lang } = useI18n();
  const { state, clientOf, approve, retry } = useSim();
  const now = useNow(2000);

  return (
    <div>
      <PageHeader title={t("q.title")} sub={t("q.sub")}>
        <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs text-ink-500 ring-1 ring-ink-100">
          <Users className="h-4 w-4" /> {state.jobs.length} jobs · 🇳🇱
        </span>
      </PageHeader>

      <LayoutGroup>
        <div className="scrollbar-thin -mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
          <div className="grid min-w-[1080px] grid-cols-6 gap-4">
            {COLUMNS.map((col) => {
              const jobs = state.jobs
                .filter((j) => col.statuses.includes(j.status))
                .sort((a, b) => (clientOf(a.clientId)?.priority === "urgent" ? -1 : 1) - (clientOf(b.clientId)?.priority === "urgent" ? -1 : 1));
              return (
                <section key={col.key} className="flex flex-col rounded-2xl bg-ink-100/50 p-2.5">
                  <header className="flex items-center gap-2 px-1.5 pb-3 pt-1">
                    <span className={cn("h-2 w-2 rounded-full", col.accent)} />
                    <h2 className="text-sm font-semibold text-ink-800">{t(col.title)}</h2>
                    <motion.span key={jobs.length} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink-500">
                      {jobs.length}
                    </motion.span>
                  </header>
                  <div className="flex min-h-[420px] flex-col gap-2.5">
                    <AnimatePresence mode="popLayout">
                      {jobs.map((j) => {
                        const c = clientOf(j.clientId);
                        if (!c) return null;
                        return (
                          <motion.article
                            key={j.id}
                            layoutId={j.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className={cn(
                              "rounded-xl bg-white p-3 shadow-sm ring-1 ring-ink-100",
                              c.priority === "urgent" && "ring-coral-500/30",
                              j.status === "review" && "ring-2 ring-sun-400",
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <Avatar name={c.name} size={28} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-medium">{c.name}</p>
                                <p className="text-[10px] text-ink-400">{j.id}</p>
                              </div>
                              {c.priority === "urgent" && <span className="h-2 w-2 shrink-0 rounded-full bg-coral-500" title={t("cl.urgent")} />}
                            </div>
                            <p className="mt-2 truncate text-[11px] text-ink-500">
                              {VISA_TYPES.find((v) => v.id === c.visaType)?.[lang]} · {CENTERS.find((x) => x.id === c.center)?.name}
                            </p>
                            {j.slot && (
                              <p className="mt-2 rounded-lg bg-ink-50 px-2 py-1 text-[11px] font-medium text-ink-700">
                                📅 {fmtDate(j.slot.date, lang)} · {j.slot.time}
                              </p>
                            )}
                            {j.reference && <p className="mt-1.5 font-mono text-[10px] text-emerald-700">{j.reference}</p>}
                            <div className="mt-2.5 flex items-center justify-between">
                              <StatusBadge status={j.status} />
                              <span className="text-[10px] text-ink-400">{ago(j.updatedAt, now, lang)}</span>
                            </div>
                            {(j.status === "retrying" || j.status === "failed") && (
                              <div className="mt-2 flex gap-1">
                                {Array.from({ length: j.maxAttempts }).map((_, i) => (
                                  <span key={i} className={cn("h-1 flex-1 rounded-full", i < j.attempts ? "bg-coral-500" : "bg-ink-100")} />
                                ))}
                              </div>
                            )}
                            {j.status === "review" && (
                              <Button className="mt-2.5 w-full py-2 text-xs" onClick={() => approve(j.id)}>
                                <Check className="h-3.5 w-3.5" /> {t("common.approve")}
                              </Button>
                            )}
                            {j.status === "failed" && (
                              <Button variant="outline" className="mt-2.5 w-full py-2 text-xs" onClick={() => retry(j.id)}>
                                <RotateCcw className="h-3.5 w-3.5" /> {t("common.retry")}
                              </Button>
                            )}
                          </motion.article>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </LayoutGroup>
    </div>
  );
}
