"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, RotateCcw, Terminal, XCircle } from "lucide-react";
import { useState } from "react";
import { AnimIcon } from "@/components/anim-icon";
import { Button, PageHeader, StatusBadge, ago, cn, fmtDate, fmtTime } from "@/components/ui";
import { CENTERS, OPERATOR_ACCOUNTS, type LogEntry } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useNow, useSim } from "@/lib/sim";

const LEVEL = {
  info: { icon: Info, cls: "text-lagoon-400" },
  success: { icon: CheckCircle2, cls: "text-emerald-400" },
  warn: { icon: AlertTriangle, cls: "text-sun-400" },
  error: { icon: XCircle, cls: "text-coral-500" },
} as const;

export default function JobsPage() {
  const { t, lang } = useI18n();
  const { state, clientOf, retry } = useSim();
  const now = useNow(2000);
  const [level, setLevel] = useState<"all" | LogEntry["level"]>("all");

  const logs = state.logs.filter((l) => level === "all" || l.level === level);
  const counts = {
    success: state.logs.filter((l) => l.level === "success").length,
    warn: state.logs.filter((l) => l.level === "warn").length,
    error: state.logs.filter((l) => l.level === "error").length,
  };

  return (
    <div>
      <PageHeader title={t("jb.title")} sub={t("jb.sub")} />

      <div className="grid gap-6 2xl:grid-cols-[1.2fr_1fr]">
        <section className="card overflow-hidden">
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="bg-ink-50/60 text-left text-[11px] uppercase tracking-wider text-ink-400">
                  <th className="px-5 py-3 font-medium">{t("jb.job")}</th>
                  <th className="px-3 py-3 font-medium">{t("cl.status")}</th>
                  <th className="px-3 py-3 font-medium">{t("jb.attempts")}</th>
                  <th className="px-3 py-3 font-medium">{t("jb.slot")}</th>
                  <th className="px-3 py-3 font-medium">{t("jb.account")}</th>
                  <th className="px-3 py-3 font-medium">{t("jb.updated")}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {state.jobs.map((j) => {
                  const c = clientOf(j.clientId);
                  return (
                    <motion.tr layout key={j.id} className="border-t border-ink-100">
                      <td className="px-5 py-3">
                        <p className="font-medium">{c?.name}</p>
                        <p className="font-mono text-[11px] text-ink-400">
                          {j.id} · {CENTERS.find((x) => x.id === c?.center)?.name}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={j.status} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: j.maxAttempts }).map((_, i) => (
                            <span key={i} className={cn("h-1.5 w-5 rounded-full", i < j.attempts ? (j.status === "booked" && i === j.attempts - 1 ? "bg-emerald-500" : "bg-coral-500") : "bg-ink-100")} />
                          ))}
                          <span className="ml-1.5 text-[11px] text-ink-400">
                            {j.attempts}/{j.maxAttempts}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-ink-600">{j.slot ? `${fmtDate(j.slot.date, lang)} · ${j.slot.time}` : "—"}</td>
                      <td className="px-3 py-3 text-xs text-ink-500">{OPERATOR_ACCOUNTS.find((a) => a.id === j.account)?.label}</td>
                      <td className="px-3 py-3 text-xs text-ink-400">{ago(j.updatedAt, now, lang)}</td>
                      <td className="px-5 py-3 text-right">
                        {j.status === "failed" && (
                          <Button variant="outline" className="px-2.5 py-1.5 text-xs" onClick={() => retry(j.id)}>
                            <AnimIcon icon={RotateCcw} hover="spin" className="h-3.5 w-3.5" /> {t("common.retry")}
                          </Button>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-[1.25rem] bg-ink-950 text-ink-200 shadow-xl">
          <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-4">
            <AnimIcon icon={Terminal} loop="pop" className="h-4 w-4 text-lagoon-400" />
            <h2 className="font-semibold text-white">{t("jb.logs")}</h2>
            <span className="rounded-full bg-sun-500/15 px-2 py-0.5 text-[10px] font-medium text-sun-400">{t("common.sim")}</span>
            <div className="ml-auto flex gap-1 text-[11px]">
              {(["all", "success", "warn", "error"] as const).map((l) => (
                <button key={l} onClick={() => setLevel(l)} className={cn("rounded-md px-2 py-1 capitalize", level === l ? "bg-white/10 text-white" : "text-ink-400 hover:text-white")}>
                  {l === "all" ? t("common.all") : `${l} ${counts[l]}`}
                </button>
              ))}
            </div>
          </div>
          <ol className="scrollbar-thin max-h-[640px] flex-1 overflow-y-auto px-3 py-3 font-mono text-[12px]">
            <AnimatePresence initial={false}>
              {logs.map((l) => {
                const L = LEVEL[l.level];
                const Icon = L.icon;
                return (
                  <motion.li
                    key={l.id}
                    layout
                    initial={{ opacity: 0, x: -12, backgroundColor: "rgb(164 184 160 / 0.12)" }}
                    animate={{ opacity: 1, x: 0, backgroundColor: "rgb(164 184 160 / 0)" }}
                    transition={{ duration: 0.7 }}
                    className="flex gap-3 rounded-lg px-2 py-1.5"
                  >
                    <span className="shrink-0 text-ink-500">{fmtTime(l.ts)}</span>
                    <span className="mt-0.5 shrink-0"><AnimIcon icon={Icon} hover="pop" className={cn("h-3.5 w-3.5", L.cls)} /></span>
                    <span className="min-w-0 flex-1 leading-relaxed">
                      {l.jobId && <span className="mr-1.5 text-ink-400">[{l.jobId}]</span>}
                      {l.center && <span className="mr-1.5 text-lagoon-400/80">{l.center}</span>}
                      <span className={l.level === "error" ? "text-coral-500" : l.level === "success" ? "text-emerald-300" : "text-ink-100"}>{l.message[lang]}</span>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </section>
      </div>
    </div>
  );
}
