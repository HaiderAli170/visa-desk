"use client";

/**
 * SIMULATED booking engine for the pitch demo.
 * It only moves mock records through statuses on a timer.
 * It never contacts VFS Global or any external site.
 */
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { BASE_DATE, CENTERS, SEED_CLIENTS, SEED_JOBS, addDays, iso, type CenterId, type Client, type Job, type LogEntry } from "./data";

export interface Settings {
  intervalSec: number;
  humanApproval: boolean;
  maxRetries: number;
  respectHours: boolean;
}

export interface FeedEvent {
  id: string;
  ts: number;
  center: CenterId;
  date: string;
  count: number;
  matched?: string;
}

interface State {
  clients: Client[];
  jobs: Job[];
  logs: LogEntry[];
  feed: FeedEvent[];
  running: boolean;
  checks: number;
  slotsSeen: number;
  lastCheck: Record<CenterId, number>;
  settings: Settings;
  seq: number;
}

type Action =
  | { type: "tick"; now: number; rand: number[] }
  | { type: "toggle" }
  | { type: "addClient"; client: Client; now: number }
  | { type: "approve"; jobId: string; now: number }
  | { type: "retry"; jobId: string; now: number }
  | { type: "cancel"; jobId: string; now: number }
  | { type: "settings"; patch: Partial<Settings> }
  | { type: "rebase"; delta: number };

const t0 = BASE_DATE.getTime();

const seedLogs: LogEntry[] = [
  { id: "L5", ts: t0 - 60_000, level: "success", jobId: "JB-2308", center: "ALG", message: { en: "Appointment confirmed for Mehdi Brahimi (simulated reference NLD-DEMO-88156).", fr: "Rendez-vous confirmé pour Mehdi Brahimi (référence simulée NLD-DEMO-88156)." } },
  { id: "L4", ts: t0 - 4 * 60_000, level: "warn", jobId: "JB-2305", center: "ORN", message: { en: "Slot was taken before submission. Retry 2 of 3 scheduled in 30 s.", fr: "Créneau pris avant validation. Essai 2 sur 3 prévu dans 30 s." } },
  { id: "L3", ts: t0 - 9 * 60_000, level: "info", center: "ALG", message: { en: "3 slots opened at Alger for 14 Dec. Matched with 2 clients.", fr: "3 créneaux ouverts à Alger le 14 déc. 2 clients compatibles." } },
  { id: "L2", ts: t0 - 15 * 60_000, level: "error", jobId: "JB-2309", center: "CZL", message: { en: "Session expired 3 times. Job stopped and flagged for an agent.", fr: "Session expirée 3 fois. Tâche arrêtée et signalée à un agent." } },
  { id: "L1", ts: t0 - 22 * 60_000, level: "info", message: { en: "Monitor started with 1 operator account and 3 centres.", fr: "Moniteur démarré avec 1 compte opérateur et 3 centres." } },
];

const initial: State = {
  clients: SEED_CLIENTS,
  jobs: SEED_JOBS,
  logs: seedLogs,
  feed: [
    { id: "F3", ts: t0 - 2 * 60_000, center: SEED_CLIENTS[1].center, date: iso(addDays(BASE_DATE, 12)), count: 3, matched: SEED_CLIENTS[1].name },
    { id: "F2", ts: t0 - 9 * 60_000, center: "ORN", date: iso(addDays(BASE_DATE, 9)), count: 1 },
    { id: "F1", ts: t0 - 17 * 60_000, center: SEED_CLIENTS[3].center, date: iso(addDays(BASE_DATE, 20)), count: 5, matched: SEED_CLIENTS[3].name },
  ],
  running: true,
  checks: 1284,
  slotsSeen: 37,
  lastCheck: { ALG: t0 - 8_000, ORN: t0 - 14_000, CZL: t0 - 21_000 },
  settings: { intervalSec: 45, humanApproval: true, maxRetries: 3, respectHours: true },
  seq: 100,
};

const TIMES = ["08:30", "08:45", "09:00", "09:30", "10:15", "11:00", "13:30", "14:15"];

function reducer(s: State, a: Action): State {
  const nameOf = (clientId: string) => s.clients.find((c) => c.id === clientId)?.name ?? clientId;
  const centerOf = (clientId: string) => s.clients.find((c) => c.id === clientId)?.center;
  const log = (seq: number, now: number, level: LogEntry["level"], en: string, fr: string, jobId?: string, center?: CenterId): LogEntry => ({
    id: `L${seq}`,
    ts: now,
    level,
    jobId,
    center,
    message: { en, fr },
  });

  switch (a.type) {
    case "rebase": {
      // Shift seed timestamps so "x minutes ago" is relative to when the demo opens.
      const d = a.delta;
      const lastCheck = Object.fromEntries(Object.entries(s.lastCheck).map(([k, v]) => [k, v + d])) as State["lastCheck"];
      return {
        ...s,
        lastCheck,
        jobs: s.jobs.map((j) => ({ ...j, updatedAt: j.updatedAt + d })),
        logs: s.logs.map((l) => ({ ...l, ts: l.ts + d })),
        feed: s.feed.map((f) => ({ ...f, ts: f.ts + d })),
      };
    }
    case "toggle":
      return { ...s, running: !s.running };
    case "settings":
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case "addClient": {
      const seq = s.seq + 1;
      const job: Job = { id: `JB-${2400 + seq}`, clientId: a.client.id, status: "queued", attempts: 0, maxAttempts: s.settings.maxRetries, updatedAt: a.now, account: "acc-1" };
      return {
        ...s,
        seq,
        clients: [a.client, ...s.clients],
        jobs: [job, ...s.jobs],
        logs: [log(seq, a.now, "info", `New client ${a.client.name} added to the queue.`, `Nouveau client ${a.client.name} ajouté à la file.`, job.id, a.client.center), ...s.logs],
      };
    }
    case "approve": {
      const seq = s.seq + 1;
      const job = s.jobs.find((j) => j.id === a.jobId);
      return {
        ...s,
        seq,
        jobs: s.jobs.map((j) => (j.id === a.jobId ? { ...j, status: "booking", updatedAt: a.now } : j)),
        logs: job ? [log(seq, a.now, "info", `Agent approved slot for ${nameOf(job.clientId)}. Booking…`, `Créneau validé par un agent pour ${nameOf(job.clientId)}. Réservation…`, job.id, centerOf(job.clientId)), ...s.logs] : s.logs,
      };
    }
    case "retry": {
      const seq = s.seq + 1;
      const job = s.jobs.find((j) => j.id === a.jobId);
      return {
        ...s,
        seq,
        jobs: s.jobs.map((j) => (j.id === a.jobId ? { ...j, status: "watching", attempts: 0, updatedAt: a.now } : j)),
        logs: job ? [log(seq, a.now, "info", `Job restarted manually for ${nameOf(job.clientId)}.`, `Tâche relancée manuellement pour ${nameOf(job.clientId)}.`, job.id), ...s.logs] : s.logs,
      };
    }
    case "cancel": {
      return { ...s, jobs: s.jobs.filter((j) => j.id !== a.jobId) };
    }
    case "tick": {
      if (!s.running) return s;
      const [r1, r2, r3, r4, r5] = a.rand;
      let seq = s.seq;
      const logs: LogEntry[] = [];
      const feed: FeedEvent[] = [];
      let jobs = s.jobs;
      let slotsSeen = s.slotsSeen;
      const center = CENTERS[Math.floor(r1 * CENTERS.length)].id;
      const lastCheck = { ...s.lastCheck, [center]: a.now };

      // 1) Progress one in-flight job.
      const moving = jobs.find((j) => j.status === "booking" || j.status === "slot_found" || j.status === "retrying" || j.status === "queued");
      if (moving) {
        const name = nameOf(moving.clientId);
        const c = centerOf(moving.clientId);
        let next: Job = { ...moving, updatedAt: a.now };
        if (moving.status === "queued") {
          next.status = "watching";
          logs.push(log(++seq, a.now, "info", `Now watching slots for ${name}.`, `Surveillance des créneaux pour ${name}.`, moving.id, c));
        } else if (moving.status === "slot_found") {
          next.status = s.settings.humanApproval ? "review" : "booking";
          logs.push(
            s.settings.humanApproval
              ? log(++seq, a.now, "warn", `Slot held for ${name}. Waiting for agent approval.`, `Créneau réservé pour ${name}. En attente de validation.`, moving.id, c)
              : log(++seq, a.now, "info", `Submitting booking for ${name}…`, `Envoi de la réservation pour ${name}…`, moving.id, c),
          );
        } else if (moving.status === "booking") {
          next.attempts = moving.attempts + 1;
          if (r2 > 0.3) {
            next.status = "booked";
            next.reference = `NLD-DEMO-${Math.floor(80000 + r3 * 19999)}`;
            logs.push(log(++seq, a.now, "success", `Booked ${name} (simulated ref ${next.reference}).`, `${name} réservé (réf. simulée ${next.reference}).`, moving.id, c));
          } else if (next.attempts >= moving.maxAttempts) {
            next.status = "failed";
            logs.push(log(++seq, a.now, "error", `Gave up after ${next.attempts} attempts for ${name}. Flagged for an agent.`, `Abandon après ${next.attempts} essais pour ${name}. Signalé à un agent.`, moving.id, c));
          } else {
            next.status = "retrying";
            logs.push(log(++seq, a.now, "warn", `Slot no longer available for ${name}. Retry ${next.attempts + 1} of ${moving.maxAttempts}.`, `Créneau plus disponible pour ${name}. Essai ${next.attempts + 1} sur ${moving.maxAttempts}.`, moving.id, c));
          }
        } else if (moving.status === "retrying") {
          next.status = "watching";
          next.slot = undefined;
          logs.push(log(++seq, a.now, "info", `Back to watching for ${name} after a safe back-off.`, `Retour en surveillance pour ${name} après une pause.`, moving.id, c));
        }
        jobs = jobs.map((j) => (j.id === moving.id ? next : j));
      }

      // 2) Sometimes a slot opens.
      if (r4 > 0.55) {
        const count = 1 + Math.floor(r5 * 6);
        const date = iso(addDays(BASE_DATE, 5 + Math.floor(r3 * 28)));
        slotsSeen += count;
        const match = jobs
          .filter((j) => j.status === "watching" && centerOf(j.clientId) === center)
          .sort((x, y) => {
            const px = s.clients.find((c) => c.id === x.clientId)?.priority === "urgent" ? 0 : 1;
            const py = s.clients.find((c) => c.id === y.clientId)?.priority === "urgent" ? 0 : 1;
            return px - py;
          })[0];
        const cname = CENTERS.find((c) => c.id === center)!.name;
        feed.push({ id: `F${++seq}`, ts: a.now, center, date, count, matched: match ? nameOf(match.clientId) : undefined });
        logs.push(log(++seq, a.now, "info", `${count} slot${count > 1 ? "s" : ""} opened at ${cname} for ${date}.`, `${count} créneau${count > 1 ? "x" : ""} ouvert${count > 1 ? "s" : ""} à ${cname} le ${date}.`, undefined, center));
        if (match) {
          jobs = jobs.map((j) => (j.id === match.id ? { ...j, status: "slot_found", slot: { date, time: TIMES[Math.floor(r2 * TIMES.length)] }, updatedAt: a.now } : j));
        }
      }

      return {
        ...s,
        seq,
        jobs,
        slotsSeen,
        lastCheck,
        checks: s.checks + 1,
        logs: [...logs.reverse(), ...s.logs].slice(0, 120),
        feed: [...feed, ...s.feed].slice(0, 30),
      };
    }
  }
}

const Ctx = createContext<{
  state: State;
  toggle: () => void;
  addClient: (c: Client) => void;
  approve: (id: string) => void;
  retry: (id: string) => void;
  cancel: (id: string) => void;
  updateSettings: (p: Partial<Settings>) => void;
  clientOf: (id: string) => Client | undefined;
  jobOf: (clientId: string) => Job | undefined;
} | null>(null);

export function SimProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  useEffect(() => {
    dispatch({ type: "rebase", delta: Date.now() - t0 });
  }, []);

  useEffect(() => {
    // Demo pace: one tick every 2.6 s so the pitch feels alive.
    const id = setInterval(() => {
      dispatch({ type: "tick", now: Date.now(), rand: Array.from({ length: 5 }, Math.random) });
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const api = useMemo(
    () => ({
      state,
      toggle: () => dispatch({ type: "toggle" }),
      addClient: (client: Client) => dispatch({ type: "addClient", client, now: Date.now() }),
      approve: (jobId: string) => dispatch({ type: "approve", jobId, now: Date.now() }),
      retry: (jobId: string) => dispatch({ type: "retry", jobId, now: Date.now() }),
      cancel: (jobId: string) => dispatch({ type: "cancel", jobId, now: Date.now() }),
      updateSettings: (patch: Partial<Settings>) => dispatch({ type: "settings", patch }),
      clientOf: (id: string) => state.clients.find((c) => c.id === id),
      jobOf: (clientId: string) => state.jobs.find((j) => j.clientId === clientId),
    }),
    [state],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useSim() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSim outside SimProvider");
  return v;
}

export function useNow(every = 1000) {
  // Start from the fixed demo clock so server and client render the same text, then go live.
  const [now, setNow] = useState(t0);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
