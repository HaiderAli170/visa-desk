// All data in this file is MOCK data for the pitch demo.
// Nothing here talks to VFS Global or any real system.

export type CountryStatus = "active" | "soon" | "waitlist";

export interface Country {
  code: string;
  flag: string;
  name: { en: string; fr: string };
  status: CountryStatus;
  /** Rough share of agency demand, used for the demo charts only. */
  demand: number;
}

export const COUNTRIES: Country[] = [
  { code: "NLD", flag: "🇳🇱", name: { en: "Netherlands", fr: "Pays-Bas" }, status: "active", demand: 46 },
  { code: "AUT", flag: "🇦🇹", name: { en: "Austria", fr: "Autriche" }, status: "soon", demand: 9 },
  { code: "HRV", flag: "🇭🇷", name: { en: "Croatia", fr: "Croatie" }, status: "soon", demand: 7 },
  { code: "DNK", flag: "🇩🇰", name: { en: "Denmark", fr: "Danemark" }, status: "soon", demand: 5 },
  { code: "FIN", flag: "🇫🇮", name: { en: "Finland", fr: "Finlande" }, status: "soon", demand: 4 },
  { code: "MLT", flag: "🇲🇹", name: { en: "Malta", fr: "Malte" }, status: "soon", demand: 8 },
  { code: "NOR", flag: "🇳🇴", name: { en: "Norway", fr: "Norvège" }, status: "soon", demand: 5 },
  { code: "GRC", flag: "🇬🇷", name: { en: "Greece", fr: "Grèce" }, status: "soon", demand: 9 },
  { code: "UKR", flag: "🇺🇦", name: { en: "Ukraine", fr: "Ukraine" }, status: "soon", demand: 3 },
  { code: "DEU", flag: "🇩🇪", name: { en: "Germany", fr: "Allemagne" }, status: "waitlist", demand: 0 },
  { code: "CHE", flag: "🇨🇭", name: { en: "Switzerland", fr: "Suisse" }, status: "waitlist", demand: 0 },
];

// Guess: Algiers and Oran are the main centres; Constantine is included as a
// placeholder to show multi-centre support. Confirm with the client.
export const CENTERS = [
  { id: "ALG", name: "Alger", region: { en: "Algiers", fr: "Alger" } },
  { id: "ORN", name: "Oran", region: { en: "Oran", fr: "Oran" } },
  { id: "CZL", name: "Constantine", region: { en: "Constantine", fr: "Constantine" } },
] as const;

export type CenterId = (typeof CENTERS)[number]["id"];

export const VISA_TYPES = [
  { id: "tour", en: "Short stay · Tourism", fr: "Court séjour · Tourisme" },
  { id: "family", en: "Short stay · Family visit", fr: "Court séjour · Visite familiale" },
  { id: "business", en: "Short stay · Business", fr: "Court séjour · Affaires" },
  { id: "study", en: "Long stay · Study", fr: "Long séjour · Études" },
] as const;

export type VisaTypeId = (typeof VISA_TYPES)[number]["id"];

export type JobStatus =
  | "queued"
  | "watching"
  | "slot_found"
  | "booking"
  | "review"
  | "booked"
  | "retrying"
  | "failed";

export interface Client {
  id: string;
  name: string;
  phone: string;
  passport: string;
  passportExpiry: string;
  country: string;
  center: CenterId;
  visaType: VisaTypeId;
  travelers: number;
  earliest: string;
  latest: string;
  priority: "normal" | "urgent";
  agent: string;
  createdAt: string;
  notes?: string;
}

export interface Job {
  id: string;
  clientId: string;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  updatedAt: number;
  slot?: { date: string; time: string };
  reference?: string;
  account: string;
}

export interface LogEntry {
  id: string;
  ts: number;
  level: "info" | "success" | "warn" | "error";
  jobId?: string;
  center?: CenterId;
  message: { en: string; fr: string };
}

export const AGENTS = ["Abderrahmane G.", "Yasmine K.", "Nassim B."];

/** Operator accounts (mock). The client said they have a test account. */
export const OPERATOR_ACCOUNTS = [
  { id: "acc-1", label: "Agency test account", email: "test-operator@agency.dz", status: "healthy" as const, lastLogin: "08:31" },
  { id: "acc-2", label: "Agency account #2", email: "ops2@agency.dz", status: "idle" as const, lastLogin: "Yesterday" },
];

const FIRST = ["Amine", "Sarah", "Yacine", "Lina", "Karim", "Nour El Houda", "Rachid", "Imane", "Walid", "Meriem", "Sofiane", "Feriel", "Mehdi", "Asma", "Riad", "Kenza", "Hichem", "Selma"];
const LAST = ["Benali", "Khelifi", "Haddad", "Mansouri", "Boudiaf", "Saidi", "Meziane", "Cherif", "Bouzid", "Taleb", "Ait Ahmed", "Hamdi", "Brahimi", "Rahmani", "Belkacem", "Ouali", "Zerrouki", "Djebbar"];

// Deterministic PRNG so server and client render the same mock data.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const BASE_DATE = new Date("2026-12-02T09:00:00");

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function buildClients(): Client[] {
  const r = rng(42);
  const centers: CenterId[] = ["ALG", "ALG", "ALG", "ORN", "ORN", "CZL"];
  const visas: VisaTypeId[] = ["tour", "tour", "family", "family", "business", "study"];
  return FIRST.map((f, i) => {
    const start = Math.floor(r() * 20) + 3;
    return {
      id: `CL-${1040 + i}`,
      name: `${f} ${LAST[i]}`,
      phone: `+213 ${5 + Math.floor(r() * 3)}${Math.floor(r() * 10)} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))}`,
      passport: `${String.fromCharCode(65 + Math.floor(r() * 26))}${Math.floor(10000000 + r() * 89999999)}`,
      passportExpiry: iso(addDays(BASE_DATE, 200 + Math.floor(r() * 1400))),
      country: i < 14 ? "NLD" : ["GRC", "MLT", "AUT", "HRV"][i - 14],
      center: centers[Math.floor(r() * centers.length)],
      visaType: visas[Math.floor(r() * visas.length)],
      travelers: r() > 0.7 ? Math.ceil(r() * 4) : 1,
      earliest: iso(addDays(BASE_DATE, start)),
      latest: iso(addDays(BASE_DATE, start + 14 + Math.floor(r() * 30))),
      priority: r() > 0.75 ? "urgent" : "normal",
      agent: AGENTS[i % AGENTS.length],
      createdAt: iso(addDays(BASE_DATE, -Math.floor(r() * 12))),
      notes: i === 2 ? "Wants morning slot, travels with spouse." : undefined,
    };
  });
}

export const SEED_CLIENTS = buildClients();

const SEED_STATUSES: JobStatus[] = ["booked", "watching", "watching", "review", "booked", "retrying", "watching", "queued", "booked", "failed", "watching", "queued", "watching", "booked"];

export const SEED_JOBS: Job[] = SEED_CLIENTS.filter((c) => c.country === "NLD").map((c, i) => {
  const status = SEED_STATUSES[i % SEED_STATUSES.length];
  const slotDate = iso(addDays(BASE_DATE, 6 + i));
  return {
    id: `JB-${2300 + i}`,
    clientId: c.id,
    status,
    attempts: status === "retrying" ? 2 : status === "failed" ? 3 : status === "booked" ? 1 : 0,
    maxAttempts: 3,
    updatedAt: BASE_DATE.getTime() - i * 7 * 60_000,
    slot: status === "booked" || status === "review" ? { date: slotDate, time: ["08:45", "09:30", "10:15", "11:00"][i % 4] } : undefined,
    reference: status === "booked" ? `NLD-DEMO-${88100 + i * 7}` : undefined,
    account: i % 3 === 0 ? "acc-2" : "acc-1",
  };
});

/** Simulated availability heatmap: slots per day for the next N days. */
export function availability(center: CenterId, days = 35, tick = 0) {
  const seed = center.charCodeAt(0) * 31 + center.charCodeAt(1) * 7 + tick;
  const r = rng(seed);
  return Array.from({ length: days }, (_, i) => {
    const d = addDays(BASE_DATE, i);
    const dow = d.getDay(); // VFS Algeria works Sun–Thu
    const closed = dow === 5 || dow === 6;
    const v = r();
    const slots = closed ? -1 : v > 0.82 ? Math.floor(r() * 9) + 1 : v > 0.7 ? 1 : 0;
    return { date: iso(d), dow, slots };
  });
}

export const HOURLY_CHECKS = [12, 18, 22, 31, 44, 52, 61, 58, 49, 40, 36, 42, 55, 63, 70, 66, 48, 34, 28, 22, 18, 15, 13, 11];
export const WEEKLY_BOOKED = [
  { d: "Sun", v: 6 }, { d: "Mon", v: 9 }, { d: "Tue", v: 7 }, { d: "Wed", v: 12 }, { d: "Thu", v: 10 }, { d: "Fri", v: 2 }, { d: "Sat", v: 3 },
];
