"use client";

import { AnimatePresence, motion } from "motion/react";
import { Filter, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimIcon } from "@/components/anim-icon";
import { Avatar, Button, CountryChip, PageHeader, StatusBadge, cn, fmtDate } from "@/components/ui";
import { AGENTS, BASE_DATE, CENTERS, COUNTRIES, VISA_TYPES, addDays, iso, type CenterId, type Client, type VisaTypeId } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useSim } from "@/lib/sim";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-600">{label}</span>
      {children}
    </label>
  );
}
const input = "h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm outline-none transition focus:border-lagoon-400 focus:ring-4 focus:ring-lagoon-100";

function Drawer({ open, onClose, children, title, sub }: { open: boolean; onClose: () => void; children: React.ReactNode; title: string; sub?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 36 }}
          >
            <div className="flex items-start justify-between border-b border-ink-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                {sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function NewClientForm({ onDone }: { onDone: () => void }) {
  const { t, lang } = useI18n();
  const { addClient, state } = useSim();
  const [f, setF] = useState({
    name: "",
    phone: "+213 ",
    passport: "",
    passportExpiry: iso(addDays(BASE_DATE, 900)),
    country: "NLD",
    center: "ALG" as CenterId,
    visaType: "tour" as VisaTypeId,
    travelers: 1,
    earliest: iso(addDays(BASE_DATE, 7)),
    latest: iso(addDays(BASE_DATE, 40)),
    priority: "normal" as "normal" | "urgent",
    notes: "",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim().length > 2 && f.passport.trim().length > 5;

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        const client: Client = { ...f, id: `CL-${1100 + state.seq}`, agent: AGENTS[0], createdAt: iso(BASE_DATE), notes: f.notes || undefined };
        addClient(client);
        onDone();
      }}
    >
      <Field label={t("cl.name")}>
        <input className={input} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="ex. Amel Bensalem" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("cl.passport")}>
          <input className={input} value={f.passport} onChange={(e) => set("passport", e.target.value.toUpperCase())} placeholder="A12345678" />
        </Field>
        <Field label={t("cl.expiry")}>
          <input type="date" className={input} value={f.passportExpiry} onChange={(e) => set("passportExpiry", e.target.value)} />
        </Field>
      </div>
      <Field label={t("cl.phone")}>
        <input className={input} value={f.phone} onChange={(e) => set("phone", e.target.value)} />
      </Field>
      <Field label={t("cl.dest")}>
        <div className="grid grid-cols-2 gap-2">
          {COUNTRIES.filter((c) => c.status !== "waitlist").slice(0, 4).map((c) => (
            <button
              type="button"
              key={c.code}
              disabled={c.status !== "active"}
              onClick={() => set("country", c.code)}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition",
                f.country === c.code ? "border-lagoon-400 bg-lagoon-50 ring-4 ring-lagoon-100" : "border-ink-200",
                c.status !== "active" && "cursor-not-allowed opacity-50",
              )}
            >
              <span className="text-lg">{c.flag}</span>
              <span className="flex-1">{c.name[lang]}</span>
              {c.status !== "active" && <span className="text-[10px] text-ink-400">{t("common.soon")}</span>}
            </button>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("cl.center")}>
          <select className={input} value={f.center} onChange={(e) => set("center", e.target.value as CenterId)}>
            {CENTERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("cl.travelers")}>
          <input type="number" min={1} max={8} className={input} value={f.travelers} onChange={(e) => set("travelers", Number(e.target.value))} />
        </Field>
      </div>
      <Field label={t("cl.visa")}>
        <select className={input} value={f.visaType} onChange={(e) => set("visaType", e.target.value as VisaTypeId)}>
          {VISA_TYPES.map((v) => (
            <option key={v.id} value={v.id}>
              {v[lang]}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("cl.earliest")}>
          <input type="date" className={input} value={f.earliest} onChange={(e) => set("earliest", e.target.value)} />
        </Field>
        <Field label={t("cl.latest")}>
          <input type="date" className={input} value={f.latest} onChange={(e) => set("latest", e.target.value)} />
        </Field>
      </div>
      <Field label={t("cl.priority")}>
        <div className="flex gap-2">
          {(["normal", "urgent"] as const).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => set("priority", p)}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                f.priority === p ? (p === "urgent" ? "border-coral-500 bg-coral-100 text-coral-600" : "border-lagoon-400 bg-lagoon-50 text-lagoon-700") : "border-ink-200 text-ink-500",
              )}
            >
              {t(p === "urgent" ? "cl.urgent" : "cl.normal")}
            </button>
          ))}
        </div>
      </Field>
      <Field label={t("cl.notes")}>
        <textarea className={cn(input, "h-20 py-2")} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </Field>
      <div className="sticky bottom-0 -mx-6 mt-2 flex gap-2 border-t border-ink-100 bg-white px-6 py-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" className="flex-1" disabled={!valid}>
          {t("common.save")}
        </Button>
      </div>
    </form>
  );
}

function ClientDetail({ c }: { c: Client }) {
  const { t, lang } = useI18n();
  const { jobOf, state } = useSim();
  const job = jobOf(c.id);
  const rows: [string, React.ReactNode][] = [
    [t("cl.passport"), <span key="p" className="font-mono">{c.passport}</span>],
    [t("cl.expiry"), fmtDate(c.passportExpiry, lang)],
    [t("cl.phone"), c.phone],
    [t("cl.dest"), <CountryChip key="c" code={c.country} />],
    [t("cl.center"), CENTERS.find((x) => x.id === c.center)?.name],
    [t("cl.visa"), VISA_TYPES.find((v) => v.id === c.visaType)?.[lang]],
    [t("cl.travelers"), c.travelers],
    [t("cl.window"), `${fmtDate(c.earliest, lang)} → ${fmtDate(c.latest, lang)}`],
    [t("cl.agent"), c.agent],
  ];
  const logs = state.logs.filter((l) => l.jobId === job?.id).slice(0, 6);
  return (
    <div>
      <div className="flex items-center gap-4">
        <Avatar name={c.name} size={56} />
        <div>
          <p className="text-lg font-semibold">{c.name}</p>
          <p className="text-xs text-ink-500">{c.id}</p>
        </div>
        <div className="ml-auto">{job && <StatusBadge status={job.status} />}</div>
      </div>
      {job?.reference && (
        <div className="mt-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-lagoon-50 p-4 ring-1 ring-emerald-100">
          <p className="text-xs text-emerald-700">{t("jb.ref")}</p>
          <p className="font-mono text-lg font-semibold text-ink-900">{job.reference}</p>
          {job.slot && <p className="text-xs text-ink-500">{fmtDate(job.slot.date, lang)} · {job.slot.time}</p>}
        </div>
      )}
      <dl className="mt-5 divide-y divide-ink-100 rounded-2xl border border-ink-100">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-ink-500">{k}</dt>
            <dd className="text-right font-medium text-ink-800">{v}</dd>
          </div>
        ))}
      </dl>
      {c.notes && <p className="mt-4 rounded-xl bg-sun-100/60 p-3 text-sm text-ink-700">📝 {c.notes}</p>}
      {logs.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t("jb.logs")}</p>
          <ol className="relative ml-2 border-l border-ink-100">
            {logs.map((l) => (
              <li key={l.id} className="mb-3 ml-4">
                <span className={cn("absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white", l.level === "success" ? "bg-emerald-500" : l.level === "error" ? "bg-coral-500" : l.level === "warn" ? "bg-sun-500" : "bg-lagoon-500")} />
                <p className="text-sm text-ink-700">{l.message[lang]}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export default function ClientsPage() {
  const { t, lang } = useI18n();
  const { state, jobOf } = useSim();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "urgent" | "booked" | "active">("all");
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<Client | null>(null);

  const rows = useMemo(() => {
    return state.clients.filter((c) => {
      const s = q.toLowerCase();
      if (s && !(c.name.toLowerCase().includes(s) || c.passport.toLowerCase().includes(s) || c.id.toLowerCase().includes(s))) return false;
      const j = jobOf(c.id);
      if (filter === "urgent") return c.priority === "urgent";
      if (filter === "booked") return j?.status === "booked";
      if (filter === "active") return j && !["booked", "failed"].includes(j.status);
      return true;
    });
  }, [state.clients, q, filter, jobOf]);

  const filters = [
    { k: "all", l: t("common.all") },
    { k: "active", l: t("st.watching") },
    { k: "urgent", l: t("cl.urgent") },
    { k: "booked", l: t("st.booked") },
  ] as const;

  return (
    <div>
      <PageHeader title={t("cl.title")} sub={t("cl.sub")}>
        <motion.span whileHover="hover">
          <Button onClick={() => setAdding(true)}>
            <AnimIcon icon={Plus} hover="spin" className="h-4 w-4" strokeWidth={2.4} /> {t("common.add")}
          </Button>
        </motion.span>
      </PageHeader>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.search")} className="h-10 w-full rounded-xl border border-ink-100 bg-ink-50 pl-9 pr-3 text-sm outline-none focus:border-lagoon-400 focus:bg-white focus:ring-4 focus:ring-lagoon-100" />
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-ink-50 p-1">
            <Filter className="mx-2 h-4 w-4 text-ink-400" />
            {filters.map((f) => (
              <button key={f.k} onClick={() => setFilter(f.k)} className={cn("relative rounded-lg px-3 py-1.5 text-xs font-medium", filter === f.k ? "text-ink-900" : "text-ink-500")}>
                {filter === f.k && <motion.span layoutId="cl-filter" className="absolute inset-0 rounded-lg bg-white shadow-sm" />}
                <span className="relative">{f.l}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink-400">
                <th className="px-5 py-3 font-medium">{t("cl.name")}</th>
                <th className="px-3 py-3 font-medium">{t("cl.dest")}</th>
                <th className="px-3 py-3 font-medium">{t("cl.visa")}</th>
                <th className="px-3 py-3 font-medium">{t("cl.center")}</th>
                <th className="px-3 py-3 font-medium">{t("cl.window")}</th>
                <th className="px-3 py-3 font-medium">{t("cl.agent")}</th>
                <th className="px-5 py-3 font-medium">{t("cl.status")}</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {rows.map((c, i) => {
                  const j = jobOf(c.id);
                  return (
                    <motion.tr
                      key={c.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 12) * 0.025 } }}
                      exit={{ opacity: 0 }}
                      onClick={() => setSelected(c)}
                      className="cursor-pointer border-t border-ink-100 transition-colors hover:bg-lagoon-50/40"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={c.name} />
                          <div>
                            <p className="flex items-center gap-2 font-medium text-ink-900">
                              {c.name}
                              {c.priority === "urgent" && <span className="rounded bg-coral-100 px-1.5 py-0.5 text-[10px] font-semibold text-coral-600">{t("cl.urgent")}</span>}
                            </p>
                            <p className="font-mono text-[11px] text-ink-400">{c.passport}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <CountryChip code={c.country} />
                      </td>
                      <td className="px-3 py-3 text-ink-600">{VISA_TYPES.find((v) => v.id === c.visaType)?.[lang]}</td>
                      <td className="px-3 py-3 text-ink-600">{CENTERS.find((x) => x.id === c.center)?.name}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink-600">
                        {fmtDate(c.earliest, lang)} → {fmtDate(c.latest, lang)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink-600">{c.agent}</td>
                      <td className="px-5 py-3">{j ? <StatusBadge status={j.status} /> : <span className="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] text-ink-500">{t("common.soon")}</span>}</td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        <div className="border-t border-ink-100 px-5 py-3 text-xs text-ink-400">
          {rows.length} / {state.clients.length}
        </div>
      </div>

      <Drawer open={adding} onClose={() => setAdding(false)} title={t("cl.newTitle")} sub={t("cl.newSub")}>
        <NewClientForm onDone={() => setAdding(false)} />
      </Drawer>
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={lang === "fr" ? "Dossier client" : "Client file"} sub={selected?.id}>
        {selected && <ClientDetail c={selected} />}
      </Drawer>
    </div>
  );
}
