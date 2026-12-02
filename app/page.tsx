"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowRight, BellRing, CheckCircle2, ClipboardList, Hand, History, Layers, Radar, RefreshCcw, ShieldCheck, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { AnimIcon } from "@/components/anim-icon";
import { DrawnUnderline, FlowLines, Magnetic, Marquee, SplitLines, TiltCard } from "@/components/fx";
import { Logo } from "@/components/logo";
import { cn } from "@/components/ui";
import { COUNTRIES } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

const L = {
  navFeatures: { en: "Features", fr: "Fonctionnalités" },
  navCountries: { en: "Countries", fr: "Pays" },
  navHow: { en: "How it works", fr: "Fonctionnement" },
  open: { en: "Open dashboard", fr: "Ouvrir le tableau de bord" },
  badge: { en: "Built for travel agencies in Algeria", fr: "Conçu pour les agences de voyage en Algérie" },
  h1a: { en: "Your clients walk in.", fr: "Vos clients arrivent." },
  h1b1: { en: "Their visa slot is", fr: "Leur rendez-vous est" },
  h1b2: { en: "already booked.", fr: "déjà réservé." },
  sub: {
    en: "VisaDesk watches appointment availability for your clients, queues them by priority, and books the moment a slot opens, with safe retries and a clear log of every step.",
    fr: "VisaDesk surveille les disponibilités pour vos clients, les classe par priorité et réserve dès qu'un créneau s'ouvre, avec des essais sécurisés et un journal clair de chaque étape.",
  },
  cta2: { en: "See how it works", fr: "Voir le fonctionnement" },
  demo: { en: "Pitch prototype · all data is simulated", fr: "Prototype de démonstration · données simulées" },
  s1: { en: "VFS countries in Algeria", fr: "Pays VFS en Algérie" },
  s2: { en: "Centres monitored", fr: "Centres surveillés" },
  s3: { en: "Slot → booking target", fr: "Objectif créneau → réservation" },
  s4: { en: "Audit trail", fr: "Historique" },
  pvKicker: { en: "One calm desk for the whole team", fr: "Un bureau serein pour toute l'équipe" },
  pvTitle: { en: "See every client, slot and booking at a glance.", fr: "Chaque client, créneau et réservation d'un coup d'œil." },
  fKicker: { en: "Features", fr: "Fonctionnalités" },
  fTitle: { en: "Everything your desk needs, in one place", fr: "Tout ce dont votre bureau a besoin, au même endroit" },
  fSub: { en: "No more refreshing pages all day. Your team adds the client, VisaDesk does the waiting.", fr: "Fini les pages rafraîchies toute la journée. Votre équipe ajoute le client, VisaDesk attend à sa place." },
  cTitle: { en: "Netherlands first. The rest when you're ready.", fr: "Les Pays-Bas d'abord. Le reste ensuite." },
  cSub: {
    en: "Version one focuses on your highest-demand destination. Germany and Switzerland run on waitlists, so they stay out of the bot.",
    fr: "La version 1 cible votre destination la plus demandée. L'Allemagne et la Suisse fonctionnent par liste d'attente : elles restent hors du bot.",
  },
  v1: { en: "Version 1 · live priority", fr: "Version 1 · priorité" },
  later: { en: "Coming later", fr: "Plus tard" },
  wait: { en: "Waitlist only · not automated", fr: "Liste d'attente · non automatisé" },
  hTitle: { en: "From walk-in to confirmed appointment", fr: "De l'accueil au rendez-vous confirmé" },
  ctaTitle: { en: "Ready to stop losing slots to other agencies?", fr: "Prêt à ne plus perdre de créneaux face aux autres agences ?" },
  ctaSub: { en: "Explore the live demo dashboard with sample clients.", fr: "Découvrez le tableau de bord de démonstration avec des clients fictifs." },
  foot: {
    en: "Demo prototype prepared for a client pitch. The booking engine shown here is simulated and does not connect to VFS Global. VisaDesk is not affiliated with VFS Global or any embassy.",
    fr: "Prototype préparé pour une présentation client. Le moteur de réservation présenté est simulé et ne se connecte pas à VFS Global. VisaDesk n'est affilié ni à VFS Global ni à une ambassade.",
  },
} as const;

const FEATURES = [
  { icon: Users, span: "lg:col-span-2", tone: "bg-sage-200", en: ["Client records", "Passport, dates, visa type and centre for every walk-in client, in one clean file."], fr: ["Dossiers clients", "Passeport, dates, type de visa et centre pour chaque client, dans une seule fiche."] },
  { icon: Layers, span: "", tone: "bg-sand-200", en: ["Priority queue", "Urgent clients get the first matching slot. Everyone else follows in order."], fr: ["File prioritaire", "Les urgents obtiennent le premier créneau compatible. Les autres suivent dans l'ordre."] },
  { icon: Radar, span: "", tone: "bg-sand-200", en: ["Slot monitor", "Availability per country and centre on one calendar, refreshed on a schedule you control."], fr: ["Suivi des créneaux", "Disponibilités par pays et centre sur un calendrier, actualisées à votre rythme."] },
  { icon: RefreshCcw, span: "", tone: "bg-white", en: ["Safe retries", "When a slot disappears, the job backs off and tries again instead of getting stuck."], fr: ["Essais sécurisés", "Si un créneau disparaît, la tâche patiente puis réessaie au lieu de rester bloquée."] },
  { icon: Hand, span: "", tone: "bg-sage-200", en: ["Human approval", "An agent can confirm each slot before booking, so nothing is booked by mistake."], fr: ["Validation humaine", "Un agent peut confirmer chaque créneau avant réservation : aucune erreur."] },
  { icon: History, span: "lg:col-span-2", tone: "bg-white", en: ["Full audit log", "Every check, attempt and error is logged with time, centre and operator account."], fr: ["Journal complet", "Chaque vérification, essai et erreur est enregistré avec heure, centre et compte."] },
];

const STEPS = [
  { icon: ClipboardList, en: ["Add the client", "Your agent enters passport details, preferred dates and centre."], fr: ["Ajouter le client", "L'agent saisit le passeport, les dates souhaitées et le centre."] },
  { icon: Radar, en: ["We watch for slots", "The monitor checks availability for every client in the queue."], fr: ["Surveillance", "Le moniteur vérifie les disponibilités pour chaque client en file."] },
  { icon: BellRing, en: ["Slot found", "The best match is held, and your team approves it in one click."], fr: ["Créneau trouvé", "Le meilleur créneau est retenu, votre équipe valide en un clic."] },
  { icon: CheckCircle2, en: ["Booked & logged", "Confirmation reference is saved on the client file, ready to print."], fr: ["Réservé & enregistré", "La référence est enregistrée dans le dossier, prête à imprimer."] },
];

function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex rounded-full bg-ink-900/5 p-0.5 text-xs font-semibold ring-1 ring-ink-900/10">
      {(["fr", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} className={cn("relative rounded-full px-2.5 py-1 uppercase transition-colors duration-300", lang === l ? "text-ivory" : "text-ink-500")}>
          {lang === l && <motion.span layoutId="lang-landing" className="absolute inset-0 rounded-full bg-ink-900" />}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px]">
      <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="route" x1="0" x2="1">
            <stop offset="0" stopColor="#789476" stopOpacity="0.2" />
            <stop offset="1" stopColor="#c69567" />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#a4b8a0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#a4b8a0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow2">
            <stop offset="0" stopColor="#e3c7a8" stopOpacity="0.7" />
            <stop offset="1" stopColor="#e3c7a8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: 14 }).map((_, r) =>
          Array.from({ length: 18 }).map((_, c) => <circle key={`${r}-${c}`} cx={20 + c * 27} cy={20 + r * 27} r="1.2" fill="#272a24" opacity="0.1" />),
        )}
        {/* concentric "orbit" lines */}
        {[70, 110, 150].map((r, i) => (
          <circle key={r} className="hero-orbit" cx="250" cy="200" r={r} fill="none" stroke="#5e6457" strokeOpacity={0.12 - i * 0.02} strokeDasharray="2 6" />
        ))}
        <path id="flight" className="hero-route" d="M110 330 C 160 200, 300 120, 380 80" fill="none" stroke="url(#route)" strokeWidth="2.5" strokeDasharray="6 8" strokeLinecap="round" />
        <circle cx="110" cy="330" r="44" fill="url(#glow)" />
        <circle cx="380" cy="80" r="44" fill="url(#glow2)" />
        <circle cx="110" cy="330" r="6" fill="#5d785c" />
        <circle cx="380" cy="80" r="6" fill="#c69567" />
        <text x="125" y="356" fill="#272a24" opacity="0.75" fontSize="13" fontWeight="500">Alger</text>
        <text x="330" y="60" fill="#272a24" opacity="0.75" fontSize="13" fontWeight="500">Den Haag</text>
        <g className="hero-plane">
          <path d="M-10 0 L10 0 M2 -7 L8 0 L2 7 M-6 -4 L-3 0 L-6 4" stroke="#272a24" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>

      <motion.div
        className="hero-card absolute left-0 top-6 w-60 rounded-2xl border border-white/70 bg-white/60 p-4 text-ink-900 shadow-[0_30px_60px_-30px_rgb(39_42_36/0.35)] backdrop-blur-xl"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center gap-2 text-xs text-lagoon-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-lagoon-500" />
            <span className="relative h-2 w-2 rounded-full bg-lagoon-500" />
          </span>
          Slot monitor · Alger
        </div>
        <p className="mt-2 text-2xl font-semibold">3 slots</p>
        <p className="text-xs text-ink-500">🇳🇱 Netherlands · 14 Dec</p>
        <div className="mt-3 flex gap-1">
          {[3, 0, 1, 0, 5, 2, 0, 0, 4, 1].map((v, i) => (
            <motion.span
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 1 + i * 0.06, type: "spring", stiffness: 300, damping: 18 }}
              className={cn("h-6 flex-1 origin-bottom rounded", v ? "bg-lagoon-500" : "bg-ink-200/60")}
              style={{ opacity: v ? 0.35 + v / 8 : 1 }}
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        className="hero-card absolute bottom-4 right-0 w-64 rounded-2xl bg-ink-900 p-4 text-ivory shadow-2xl"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-lagoon-500/25 px-2 py-0.5 text-[11px] font-medium text-lagoon-100">Booked</span>
          <span className="text-[11px] text-ink-300">2.4 s</span>
        </div>
        <p className="mt-2 text-sm font-semibold">Sarah Khelifi</p>
        <p className="text-xs text-ink-300">Court séjour · Tourisme</p>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs ring-1 ring-white/10">
          <span className="text-ink-300">Ref.</span>
          <span className="font-mono font-medium text-sand-200">NLD-DEMO-88156</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-card absolute right-24 top-[46%] hidden rounded-xl bg-sand-200 px-3 py-2 text-xs font-semibold text-ink-900 shadow-xl sm:block"
        animate={{ rotate: [-2, 2, -2] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="mr-1 inline h-3.5 w-3.5" /> Urgent client first
      </motion.div>
    </div>
  );
}

/** Miniature dashboard shown in 3D perspective; it flattens as you scroll. */
function Preview3D() {
  const area = "M0 70 C 30 60, 50 30, 80 34 S 130 62, 160 50 S 210 8, 240 14 S 290 50, 320 44";
  return (
    <div className="preview-stage relative mx-auto max-w-6xl" style={{ perspective: 1400 }}>
      <div className="preview-3d relative origin-top rounded-[28px] border border-white/80 bg-white/70 p-3 shadow-[0_60px_120px_-40px_rgb(39_42_36/0.45)] backdrop-blur-xl" style={{ transformStyle: "preserve-3d" }}>
        <div className="grid grid-cols-[150px_1fr] gap-3 overflow-hidden rounded-[20px] bg-ivory md:grid-cols-[190px_1fr]">
          <aside className="flex flex-col gap-2 bg-ink-900 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-6 w-6 rounded-lg bg-gradient-to-br from-lagoon-400 to-lagoon-600" />
              <span className="h-2.5 w-16 rounded-full bg-white/70" />
            </div>
            {[1, 0, 0, 0, 0, 0].map((a, i) => (
              <span key={i} className={cn("flex items-center gap-2 rounded-lg px-2 py-2", a && "bg-white/10")}>
                <span className="h-3 w-3 rounded bg-lagoon-400/70" />
                <span className="h-2 rounded-full bg-white/40" style={{ width: 50 + ((i * 17) % 40) }} />
              </span>
            ))}
          </aside>
          <div className="grid gap-3 p-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["9", "bg-ink-800"],
                ["45", "bg-lagoon-500"],
                ["38", "bg-sun-500"],
                ["2.4s", "bg-coral-500"],
              ].map(([v, c], i) => (
                <div key={i} className="rounded-xl bg-white p-3 shadow-sm">
                  <span className={cn("block h-6 w-6 rounded-lg", c)} />
                  <p className="mt-2 text-lg font-semibold text-ink-900">{v}</p>
                  <span className="block h-1.5 w-16 rounded-full bg-ink-100" />
                </div>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl bg-white p-3 shadow-sm">
                <span className="block h-2 w-24 rounded-full bg-ink-200" />
                <svg viewBox="0 0 320 90" className="mt-2 h-28 w-full">
                  <defs>
                    <linearGradient id="pvFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#789476" stopOpacity="0.35" />
                      <stop offset="1" stopColor="#789476" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={`${area} L320 90 L0 90 Z`} fill="url(#pvFill)" />
                  <path className="pv-line" d={area} fill="none" stroke="#5d785c" strokeWidth="2.5" />
                </svg>
              </div>
              <div className="grid gap-2 rounded-xl bg-white p-3 shadow-sm">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={cn("h-6 w-6 rounded-full", ["bg-lagoon-400", "bg-sun-400", "bg-ink-300", "bg-lagoon-500"][i])} />
                    <span className="h-2 flex-1 rounded-full bg-ink-100" />
                    <span className={cn("h-4 w-12 rounded-full", i === 1 ? "bg-sun-100" : "bg-lagoon-100")} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* floating depth badges */}
        <div className="preview-badge absolute -left-4 top-1/3 hidden rounded-2xl bg-white px-4 py-3 shadow-xl md:block" style={{ transform: "translateZ(80px)" }}>
          <p className="text-[10px] text-ink-400">Alger · 14 Dec</p>
          <p className="text-sm font-semibold text-ink-900">+3 slots opened</p>
        </div>
        <div className="preview-badge absolute -right-4 bottom-10 hidden rounded-2xl bg-ink-900 px-4 py-3 text-ivory shadow-xl md:block" style={{ transform: "translateZ(120px)" }}>
          <p className="text-[10px] text-ink-300">NLD-DEMO-88156</p>
          <p className="text-sm font-semibold">Booked in 2.4 s ✓</p>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { lang } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const tx = (k: keyof typeof L) => L[k][lang];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".hero-fade", { y: 20, opacity: 0, duration: 0.8, stagger: 0.1, delay: 0.5 })
          .from(".hero-card", { scale: 0.85, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.6")
          .from(".hero-route", { strokeDashoffset: 300, opacity: 0, duration: 1.2 }, "<")
          .from(".hero-orbit", { scale: 0.6, opacity: 0, transformOrigin: "250px 200px", stagger: 0.12, duration: 1 }, "<");

        gsap.to(".hero-orbit", { rotate: 360, transformOrigin: "250px 200px", duration: 60, repeat: -1, ease: "none" });
        gsap.to(".hero-plane", {
          motionPath: { path: "#flight", align: "#flight", alignOrigin: [0.5, 0.5], autoRotate: true },
          duration: 6,
          repeat: -1,
          ease: "power1.inOut",
        });

        // 3D preview: tilted back, then flattens and scales up while scrolling.
        gsap.fromTo(
          ".preview-3d",
          { rotateX: 32, scale: 0.86, y: 40 },
          { rotateX: 0, scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".preview-stage", start: "top 95%", end: "top 25%", scrub: 1 } },
        );
        const line = document.querySelector<SVGPathElement>(".pv-line");
        if (line) {
          const len = line.getTotalLength();
          gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".preview-stage", start: "top 80%", end: "top 30%", scrub: 1 } });
        }

        gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
        });
        gsap.from(".feature-card", {
          y: 60,
          opacity: 0,
          rotateX: -12,
          transformPerspective: 800,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: ".features-grid", start: "top 80%" },
        });
        gsap.fromTo(".steps-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 75%", end: "bottom 60%", scrub: true } });
        gsap.from(".step", { y: 30, opacity: 0, stagger: 0.15, duration: 0.7, scrollTrigger: { trigger: ".steps", start: "top 75%" } });
        gsap.from(".stat-num", { textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 }, stagger: 0.1, scrollTrigger: { trigger: ".stats", start: "top 90%" } });
      });
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const active = COUNTRIES.find((c) => c.status === "active")!;
  const soon = COUNTRIES.filter((c) => c.status === "soon");
  const wait = COUNTRIES.filter((c) => c.status === "waitlist");

  return (
    <div ref={root} className="overflow-x-hidden bg-ivory text-ink-900">
      {/* HERO */}
      <section className="grain relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_15%_20%,#dcdfd8_0%,transparent_60%),radial-gradient(50%_50%_at_90%_10%,#e8d5c2_0%,transparent_60%),radial-gradient(40%_40%_at_70%_90%,#e3e9dd_0%,transparent_70%)]" />
        <FlowLines className="absolute inset-0 h-full w-full" />

        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Logo />
          <nav className="hidden items-center gap-1 rounded-full bg-white/50 p-1 text-sm text-ink-600 ring-1 ring-ink-900/5 backdrop-blur md:flex">
            {[
              ["#features", tx("navFeatures")],
              ["#countries", tx("navCountries")],
              ["#how", tx("navHow")],
            ].map(([h, l]) => (
              <a key={h} href={h} className="rounded-full px-4 py-1.5 transition-colors duration-300 hover:bg-white hover:text-ink-900">
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <LangSwitch />
            <Link href="/dashboard" className="hidden rounded-full bg-ink-900 px-4 py-2 text-sm font-medium text-ivory transition-colors duration-300 hover:bg-ink-700 sm:inline-flex">
              {tx("open")}
            </Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-14">
          <div>
            <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-ink-900/10 bg-white/60 px-3 py-1.5 text-xs text-lagoon-700 backdrop-blur">
              <AnimIcon icon={ShieldCheck} loop="pop" className="h-3.5 w-3.5" /> {tx("badge")}
            </span>
            <h1 className="mt-6 text-[40px] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[62px]">
              <SplitLines key={`a-${lang}`} as="span" by="words" onScroll={false} className="block">
                {tx("h1a")}
              </SplitLines>
              <SplitLines key={`b-${lang}`} as="span" by="words" onScroll={false} delay={0.2} className="block text-ink-500">
                {tx("h1b1")}
              </SplitLines>
              <span className="relative inline-block">
                <SplitLines key={`c-${lang}`} as="span" by="chars" onScroll={false} delay={0.45} gradient={["#5d785c", "#c69567"]} className="block pb-1 text-lagoon-600">
                  {tx("h1b2")}
                </SplitLines>
                <DrawnUnderline delay={1.2} />
              </span>
            </h1>
            <SplitLines key={`s-${lang}`} onScroll={false} delay={0.6} className="mt-7 max-w-xl text-base leading-relaxed text-ink-600 md:text-lg">
              {tx("sub")}
            </SplitLines>
            <div className="hero-fade mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <Link href="/dashboard" className="group inline-flex items-center gap-2 rounded-full bg-ink-900 py-3.5 pl-6 pr-2 text-sm font-semibold text-ivory shadow-[0_18px_40px_-14px_rgb(39_42_36/0.6)] transition-colors duration-300 hover:bg-ink-800">
                  {tx("open")}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand-200 text-ink-900 transition-transform duration-500 group-hover:-rotate-45">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </Magnetic>
              <Magnetic>
                <a href="#how" className="inline-flex items-center rounded-full border border-ink-900/15 bg-white/50 px-6 py-3.5 text-sm font-medium text-ink-800 backdrop-blur transition-colors duration-300 hover:bg-white">
                  {tx("cta2")}
                </a>
              </Magnetic>
            </div>
            <p className="hero-fade mt-6 text-xs text-ink-400">{tx("demo")}</p>
          </div>
          <HeroVisual />
        </div>

        {/* Countries marquee */}
        <Marquee className="relative z-10 border-y border-ink-900/5 bg-white/40 py-4 backdrop-blur">
          {COUNTRIES.map((c) => (
            <span key={c.code} className={cn("flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm", c.status === "active" ? "bg-ink-900 text-ivory" : c.status === "waitlist" ? "text-ink-300 line-through" : "bg-white/70 text-ink-700")}>
              <span className="text-base">{c.flag}</span>
              {c.name[lang]}
              <span className="text-[10px] opacity-60">· {c.status === "active" ? "V1" : c.status === "waitlist" ? (lang === "fr" ? "liste d'attente" : "waitlist") : lang === "fr" ? "bientôt" : "soon"}</span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* STATS */}
      <section className="stats mx-auto mt-14 max-w-6xl px-5 md:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-ink-900/5 ring-1 ring-ink-900/5 md:grid-cols-4">
          {[
            ["11", "", tx("s1")],
            ["3", "", tx("s2")],
            ["3", "< ", tx("s3")],
            ["100", "", tx("s4")],
          ].map(([v, pre, l], i) => (
            <div key={l} className="bg-[#fffdf9] px-6 py-7">
              <p className="text-4xl font-semibold tracking-tight text-ink-900">
                {pre}
                <span className="stat-num">{v}</span>
                {i === 2 ? " s" : i === 3 ? "%" : ""}
              </p>
              <p className="mt-1 text-xs text-ink-500">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3D PREVIEW */}
      <section className="px-5 pt-24 md:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="reveal text-xs font-semibold uppercase tracking-[0.2em] text-sun-600">{tx("pvKicker")}</p>
          <SplitLines key={`pv-${lang}`} as="h2" className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
            {tx("pvTitle")}
          </SplitLines>
        </div>
        <Preview3D />
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-28 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="reveal text-xs font-semibold uppercase tracking-[0.2em] text-lagoon-600">{tx("fKicker")}</p>
          <SplitLines key={`f-${lang}`} as="h2" className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            {tx("fTitle")}
          </SplitLines>
          <SplitLines key={`fs-${lang}`} className="mt-4 text-ink-500" delay={0.15}>
            {tx("fSub")}
          </SplitLines>
        </div>
        <div className="features-grid mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            const [title, body] = f[lang];
            return (
              <div key={title} className={cn("feature-card", f.span)}>
                <TiltCard className="rounded-3xl">
                  <motion.div whileHover="hover" className={cn("group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-3xl border border-ink-900/5 p-7", f.tone)}>
                    <svg className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 text-ink-900/10" viewBox="0 0 100 100" aria-hidden>
                      {[20, 32, 44].map((r) => (
                        <motion.circle key={r} cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeDasharray="3 5" variants={{ hover: { rotate: 90 } }} transition={{ duration: 1.2, ease: "easeInOut" }} style={{ originX: "50px", originY: "50px" }} />
                      ))}
                    </svg>
                    <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-900 text-sand-200 transition-colors duration-500 group-hover:bg-lagoon-600 group-hover:text-white" style={{ transform: "translateZ(40px)" }}>
                      <AnimIcon icon={Icon} hover="tilt" className="h-5 w-5" delay={i * 0.1} />
                    </span>
                    <div className="relative mt-10" style={{ transform: "translateZ(30px)" }}>
                      <h3 className="text-xl font-semibold">{title}</h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">{body}</p>
                    </div>
                  </motion.div>
                </TiltCard>
              </div>
            );
          })}
        </div>
      </section>

      {/* COUNTRIES */}
      <section id="countries" className="bg-sage-200/50 py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="max-w-2xl">
            <SplitLines key={`c-${lang}`} as="h2" className="text-3xl font-semibold tracking-tight md:text-4xl">
              {tx("cTitle")}
            </SplitLines>
            <SplitLines key={`cs-${lang}`} className="mt-4 text-ink-600" delay={0.15}>
              {tx("cSub")}
            </SplitLines>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.3fr]">
            <TiltCard className="rounded-3xl" max={6}>
              <div className="reveal relative h-full overflow-hidden rounded-3xl bg-ink-900 p-8 text-ivory">
                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sand-200/20 blur-3xl" />
                <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-lagoon-500/25 blur-3xl" />
                <span className="relative inline-flex items-center gap-2 rounded-full bg-lagoon-500/20 px-3 py-1 text-xs font-medium text-lagoon-100 ring-1 ring-lagoon-400/30">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lagoon-400" /> {tx("v1")}
                </span>
                <p className="relative mt-6 text-5xl" style={{ transform: "translateZ(50px)" }}>
                  {active.flag}
                </p>
                <h3 className="relative mt-3 text-3xl font-semibold">{active.name[lang]}</h3>
                <p className="relative mt-2 text-sm text-ink-300">Alger · Oran · Constantine*</p>
                <div className="relative mt-8 grid grid-cols-3 gap-3 text-center">
                  {[
                    ["46%", lang === "fr" ? "de la demande" : "of demand"],
                    ["4", lang === "fr" ? "types de visa" : "visa types"],
                    ["24/7", lang === "fr" ? "surveillance" : "monitoring"],
                  ].map(([a, b]) => (
                    <div key={b} className="rounded-xl bg-white/5 py-3 ring-1 ring-white/10">
                      <p className="text-lg font-semibold text-sand-200">{a}</p>
                      <p className="text-[11px] text-ink-300">{b}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TiltCard>
            <div className="reveal grid content-start gap-4">
              <div className="rounded-3xl border border-ink-900/5 bg-ivory p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{tx("later")}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {soon.map((c, i) => (
                    <motion.div
                      key={c.code}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -3, backgroundColor: "#e8d5c2" }}
                      className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm text-ink-700"
                    >
                      <span className="text-lg">{c.flag}</span>
                      {c.name[lang]}
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-dashed border-ink-300 bg-ivory/60 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{tx("wait")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {wait.map((c) => (
                    <span key={c.code} className="flex items-center gap-2 rounded-xl bg-ink-100 px-3 py-2.5 text-sm text-ink-400 line-through decoration-ink-300">
                      <span className="text-lg grayscale">{c.flag}</span>
                      {c.name[lang]}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-xs text-ink-500">* {lang === "fr" ? "Centres à confirmer avec l'agence." : "Centres to be confirmed with the agency."}</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-28 md:px-8">
        <SplitLines key={`h-${lang}`} as="h2" className="text-center text-3xl font-semibold tracking-tight md:text-4xl">
          {tx("hTitle")}
        </SplitLines>
        <div className="steps relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
          <svg className="absolute left-[12%] right-[12%] top-2 hidden h-12 w-[76%] md:block" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden>
            <path d="M0 24 C 120 -6, 210 54, 333 24 S 540 -6, 666 24 S 880 54, 1000 24" fill="none" stroke="#d6d9d1" strokeWidth="2" strokeDasharray="4 6" />
            <path className="steps-line" d="M0 24 C 120 -6, 210 54, 333 24 S 540 -6, 666 24 S 880 54, 1000 24" fill="none" stroke="url(#stepGrad)" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
            <defs>
              <linearGradient id="stepGrad" x1="0" x2="1">
                <stop offset="0" stopColor="#789476" />
                <stop offset="1" stopColor="#c69567" />
              </linearGradient>
            </defs>
          </svg>
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const [title, body] = s[lang];
            return (
              <motion.div key={title} whileHover="hover" className="step relative text-center">
                <span className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fffdf9] text-lagoon-600 shadow-[0_20px_40px_-20px_rgb(39_42_36/0.4)] ring-1 ring-ink-900/5">
                  <AnimIcon icon={Icon} hover="pop" loop="float" className="h-6 w-6" delay={i * 0.2} />
                </span>
                <p className="mt-5 text-xs font-semibold text-sun-600">0{i + 1}</p>
                <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                <p className="mx-auto mt-2 max-w-[240px] text-sm text-ink-500">{body}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 md:px-8">
        <div className="reveal relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-ink-900 px-8 py-16 text-center text-ivory md:py-24">
          <div className="grid-bg-dark absolute inset-0" />
          <div className="absolute left-1/2 top-0 h-64 w-[600px] -translate-x-1/2 rounded-full bg-lagoon-500/30 blur-[100px]" />
          <div className="absolute -bottom-24 right-0 h-64 w-96 rounded-full bg-sand-200/20 blur-[90px]" />
          <SplitLines key={`cta-${lang}`} as="h2" className="relative mx-auto max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
            {tx("ctaTitle")}
          </SplitLines>
          <p className="relative mt-4 text-ink-300">{tx("ctaSub")}</p>
          <div className="relative mt-9">
            <Magnetic strength={0.4}>
              <Link href="/dashboard" className="group inline-flex items-center gap-2 rounded-full bg-sand-200 py-3.5 pl-7 pr-2 text-sm font-semibold text-ink-900 transition-colors duration-300 hover:bg-ivory">
                {tx("open")}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-sand-200 transition-transform duration-500 group-hover:-rotate-45">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-900/5">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-xs text-ink-400 md:flex-row md:items-center md:justify-between md:px-8">
          <Logo />
          <p className="max-w-3xl leading-relaxed">{tx("foot")}</p>
        </div>
      </footer>
    </div>
  );
}
