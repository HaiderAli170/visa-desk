"use client";

import { motion } from "motion/react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { AnimIcon } from "@/components/anim-icon";
import { Avatar, Button, PageHeader, Toggle, cn } from "@/components/ui";
import { AGENTS, COUNTRIES, OPERATOR_ACCOUNTS } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useSim } from "@/lib/sim";

function Row({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-ink-900">{title}</p>
        {sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const { state, updateSettings } = useSim();
  const s = state.settings;

  return (
    <div className="max-w-5xl">
      <PageHeader title={t("se.title")} sub={t("se.sub")} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6 lg:col-span-2">
          <h2 className="font-semibold">{t("se.monitor")}</h2>
          <div className="mt-2 divide-y divide-ink-100">
            <Row title={t("se.interval")} sub={lang === "fr" ? "Un rythme raisonnable évite les blocages de compte." : "A sensible pace avoids account lockouts."}>
              <div className="flex rounded-xl bg-ink-50 p-1">
                {[30, 45, 60, 120].map((v) => (
                  <button key={v} onClick={() => updateSettings({ intervalSec: v })} className={cn("relative rounded-lg px-3 py-1.5 text-xs font-medium", s.intervalSec === v ? "text-ink-900" : "text-ink-500")}>
                    {s.intervalSec === v && <motion.span layoutId="interval" className="absolute inset-0 rounded-lg bg-white shadow-sm" />}
                    <span className="relative">{v}s</span>
                  </button>
                ))}
              </div>
            </Row>
            <Row title={t("se.hitl")} sub={t("se.hitlSub")}>
              <Toggle on={s.humanApproval} onChange={(v) => updateSettings({ humanApproval: v })} label={t("se.hitl")} />
            </Row>
            <Row title={t("se.retries")}>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="h-9 w-9 p-0" onClick={() => updateSettings({ maxRetries: Math.max(1, s.maxRetries - 1) })}>
                  −
                </Button>
                <motion.span key={s.maxRetries} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-6 text-center font-semibold">
                  {s.maxRetries}
                </motion.span>
                <Button variant="outline" className="h-9 w-9 p-0" onClick={() => updateSettings({ maxRetries: Math.min(6, s.maxRetries + 1) })}>
                  +
                </Button>
              </div>
            </Row>
            <Row title={t("se.quiet")}>
              <Toggle on={s.respectHours} onChange={(v) => updateSettings({ respectHours: v })} label={t("se.quiet")} />
            </Row>
          </div>
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t("se.accounts")}</h2>
            <span className="flex items-center gap-1 text-[11px] text-ink-400">
              <AnimIcon icon={ShieldCheck} loop="pop" className="h-3.5 w-3.5 text-lagoon-600" /> {lang === "fr" ? "Chiffré" : "Encrypted"}
            </span>
          </div>
          <ul className="mt-4 grid gap-3">
            {OPERATOR_ACCOUNTS.map((a) => (
              <motion.li key={a.id} whileHover="hover" className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 transition-colors duration-300 hover:border-lagoon-100 hover:bg-lagoon-50/40">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-lagoon-400">
                  <AnimIcon icon={KeyRound} hover="wiggle" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.label}</p>
                  <p className="truncate text-xs text-ink-500">{a.email}</p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", a.status === "healthy" ? "bg-emerald-50 text-emerald-700" : "bg-ink-100 text-ink-500")}>{a.status}</span>
              </motion.li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-ink-400">{lang === "fr" ? "Comptes fictifs pour la démo." : "Placeholder accounts for the demo."}</p>
        </section>

        <section className="card p-6">
          <h2 className="font-semibold">{t("se.team")}</h2>
          <ul className="mt-4 grid gap-3">
            {AGENTS.map((a, i) => (
              <li key={a} className="flex items-center gap-3">
                <Avatar name={a} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{a}</p>
                  <p className="text-xs text-ink-500">{i === 0 ? (lang === "fr" ? "Propriétaire" : "Owner") : lang === "fr" ? "Agent" : "Agent"}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-ink-100 pt-4">
            <p className="mb-2 text-sm font-medium">{t("se.lang")}</p>
            <div className="flex gap-2">
              {(["fr", "en"] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={cn("flex-1 rounded-xl border px-3 py-2 text-sm", lang === l ? "border-lagoon-400 bg-lagoon-50 text-lagoon-700" : "border-ink-200 text-ink-500")}>
                  {l === "fr" ? "Français" : "English"}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card p-6 lg:col-span-2">
          <h2 className="font-semibold">{t("se.countries")}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {COUNTRIES.map((c) => (
              <div key={c.code} className={cn("flex items-center gap-2 rounded-xl border px-3 py-2.5", c.status === "active" ? "border-lagoon-400 bg-lagoon-50" : "border-ink-100", c.status === "waitlist" && "opacity-50")}>
                <span className="text-lg">{c.flag}</span>
                <span className="flex-1 text-sm">{c.name[lang]}</span>
                <span className={cn("text-[10px] font-medium", c.status === "active" ? "text-lagoon-700" : "text-ink-400")}>
                  {c.status === "active" ? t("common.active") : c.status === "soon" ? t("common.soon") : "—"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
