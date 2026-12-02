"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bell, CalendarClock, FlaskConical, LayoutDashboard, ListOrdered, Menu, Pause, Play, Radar, Search, Settings, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useI18n, type DictKey } from "@/lib/i18n";
import { useSim } from "@/lib/sim";
import { AnimIcon, type IconMotion } from "./anim-icon";
import { Logo } from "./logo";
import { Avatar, cn } from "./ui";

const NAV: { href: string; key: DictKey; icon: typeof Users; group: "ws" | "sys"; anim: IconMotion }[] = [
  { href: "/dashboard", key: "nav.overview", anim: "pop", icon: LayoutDashboard, group: "ws" },
  { href: "/dashboard/clients", key: "nav.clients", anim: "bounce", icon: Users, group: "ws" },
  { href: "/dashboard/queue", key: "nav.queue", anim: "wiggle", icon: ListOrdered, group: "ws" },
  { href: "/dashboard/slots", key: "nav.slots", anim: "spin", icon: Radar, group: "ws" },
  { href: "/dashboard/jobs", key: "nav.jobs", anim: "tilt", icon: CalendarClock, group: "sys" },
  { href: "/dashboard/settings", key: "nav.settings", anim: "spin", icon: Settings, group: "sys" },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { t } = useI18n();
  const { state } = useSim();
  const review = state.jobs.filter((j) => j.status === "review").length;
  const groups: { g: "ws" | "sys"; label: DictKey }[] = [
    { g: "ws", label: "nav.workspace" },
    { g: "sys", label: "nav.system" },
  ];
  return (
    <nav className="flex flex-col gap-6">
      {groups.map(({ g, label }) => (
        <div key={g}>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">{t(label)}</p>
          <ul className="flex flex-col gap-1">
            {NAV.filter((n) => n.group === g).map((n) => {
              const active = n.href === "/dashboard" ? path === n.href : path.startsWith(n.href);
              const Icon = n.icon;
              return (
                <motion.li key={n.href} whileHover="hover">
                  <Link
                    href={n.href}
                    onClick={onNavigate}
                    className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors", active ? "text-white" : "text-ink-300 hover:bg-white/5 hover:text-white")}
                  >
                    {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-white/10 ring-1 ring-white/10" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                    {active && <motion.span layoutId="nav-bar" className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-lagoon-400" />}
                    <span className="relative inline-flex">
                      <AnimIcon icon={Icon} hover={n.anim} className="h-[18px] w-[18px]" />
                    </span>
                    <span className="relative">{t(n.key)}</span>
                    {n.key === "nav.queue" && review > 0 && (
                      <span className="relative ml-auto rounded-full bg-sun-500 px-1.5 py-0.5 text-[10px] font-semibold text-ink-900">{review}</span>
                    )}
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SideFooter() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-sun-400">
        <AnimIcon icon={FlaskConical} loop="float" hover="wiggle" className="h-4 w-4" />
        <span className="text-xs font-semibold">{t("common.sim")}</span>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-ink-300">{t("common.simNote")}</p>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const { state, toggle } = useSim();
  const [open, setOpen] = useState(false);
  const path = usePathname();

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col justify-between bg-ink-900 px-4 py-6 lg:flex">
        <div>
          <Link href="/" className="mb-8 block px-2">
            <Logo dark />
          </Link>
          <NavLinks />
        </div>
        <SideFooter />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between bg-ink-900 px-4 py-6 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div>
                <div className="mb-8 flex items-center justify-between px-2">
                  <Logo dark />
                  <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-ink-300 hover:bg-white/10" aria-label="Close menu">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
              <SideFooter />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8">
            <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input placeholder={t("common.search")} className="h-10 w-full rounded-xl border border-ink-100 bg-ink-50 pl-9 pr-14 text-sm outline-none transition focus:border-lagoon-400 focus:bg-white focus:ring-4 focus:ring-lagoon-100" />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-ink-200 bg-white px-1.5 py-0.5 text-[10px] text-ink-400">⌘K</kbd>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={toggle}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition",
                  state.running ? "bg-lagoon-50 text-lagoon-700 ring-1 ring-lagoon-100" : "bg-ink-100 text-ink-500",
                )}
              >
                <span className="relative flex h-2 w-2">
                  {state.running && <span className="absolute inset-0 rounded-full bg-lagoon-500 animate-pulse-ring" />}
                  <span className={cn("relative h-2 w-2 rounded-full", state.running ? "bg-lagoon-500" : "bg-ink-400")} />
                </span>
                {state.running ? t("common.live") : t("common.paused")}
                {state.running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </button>
              <div className="flex rounded-full bg-ink-100 p-0.5 text-xs font-semibold">
                {(["fr", "en"] as const).map((l) => (
                  <button key={l} onClick={() => setLang(l)} className={cn("relative rounded-full px-2.5 py-1 uppercase transition-colors", lang === l ? "text-ink-900" : "text-ink-400")}>
                    {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-white shadow-sm" />}
                    <span className="relative">{l}</span>
                  </button>
                ))}
              </div>
              <button className="relative rounded-xl p-2 text-ink-500 transition-colors duration-300 hover:bg-ink-100" aria-label="Notifications">
                <AnimIcon icon={Bell} loop="ring" hover="ring" className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral-500 ring-2 ring-white" />
              </button>
              <div className="hidden items-center gap-2 pl-1 sm:flex">
                <Avatar name="Abderrahmane Grainat" size={34} />
                <div className="hidden leading-tight xl:block">
                  <p className="text-sm font-medium">Abderrahmane G.</p>
                  <p className="text-[11px] text-ink-400">Agency owner</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8 md:py-8">
          <motion.div key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
