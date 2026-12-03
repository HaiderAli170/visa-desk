"use client";

import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { Bell, CalendarClock, ChevronDown, ChevronRight, FlaskConical, LayoutDashboard, ListOrdered, LogOut, Menu, Pause, Play, Radar, Search, Settings, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useI18n, type DictKey } from "@/lib/i18n";
import { useSim } from "@/lib/sim";
import { AnimIcon, type IconMotion } from "./anim-icon";
import { Logo } from "./logo";
import { Avatar, cn } from "./ui";

const SPRING = { type: "spring", stiffness: 420, damping: 36, mass: 0.8 } as const;

const NAV: { href: string; key: DictKey; icon: typeof Users; group: "ws" | "sys"; anim: IconMotion }[] = [
  { href: "/dashboard", key: "nav.overview", anim: "pop", icon: LayoutDashboard, group: "ws" },
  { href: "/dashboard/clients", key: "nav.clients", anim: "bounce", icon: Users, group: "ws" },
  { href: "/dashboard/queue", key: "nav.queue", anim: "wiggle", icon: ListOrdered, group: "ws" },
  { href: "/dashboard/slots", key: "nav.slots", anim: "spin", icon: Radar, group: "ws" },
  { href: "/dashboard/jobs", key: "nav.jobs", anim: "tilt", icon: CalendarClock, group: "sys" },
  { href: "/dashboard/settings", key: "nav.settings", anim: "spin", icon: Settings, group: "sys" },
];

function NavLinks({ onNavigate, id }: { onNavigate?: () => void; id: string }) {
  const path = usePathname();
  const { t } = useI18n();
  const { state } = useSim();
  const [hover, setHover] = useState<string | null>(null);
  const review = state.jobs.filter((j) => j.status === "review").length;
  const groups: { g: "ws" | "sys"; label: DictKey }[] = [
    { g: "ws", label: "nav.workspace" },
    { g: "sys", label: "nav.system" },
  ];
  let idx = 0;
  return (
    <LayoutGroup id={id}>
      <nav className="flex flex-col gap-6" onMouseLeave={() => setHover(null)}>
        {groups.map(({ g, label }) => (
          <div key={g}>
            <motion.p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
              {t(label)}
            </motion.p>
            <ul className="flex flex-col gap-1">
              {NAV.filter((n) => n.group === g).map((n) => {
                const active = n.href === "/dashboard" ? path === n.href : path.startsWith(n.href);
                const Icon = n.icon;
                const i = idx++;
                return (
                  <motion.li key={n.href} whileHover="hover" onMouseEnter={() => setHover(n.href)} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: 0.08 + i * 0.05 }}>
                    <Link
                      href={n.href}
                      onClick={onNavigate}
                      className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200", active ? "text-white" : "text-ink-900")}
                    >
                      {hover === n.href && !active && <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-xl ring-1 ring-white" transition={SPRING} />}
                      {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-sky-300" transition={SPRING} />}
                      {active && <motion.span layoutId="nav-bar" className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-cream" transition={SPRING} />}
                      <span className="relative inline-flex">
                        <AnimIcon icon={Icon} hover={n.anim} className="h-[18px] w-[18px]" />
                      </span>
                      <motion.span className="relative" variants={{ hover: { x: active ? 0 : 3 } }} transition={SPRING}>
                        {t(n.key)}
                      </motion.span>
                      <AnimatePresence>
                        {n.key === "nav.queue" && review > 0 && (
                          <motion.span
                            key={review}
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 600, damping: 20 }}
                            className="relative ml-auto rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-navy ring-1 ring-sky-200"
                          >
                            {review}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </LayoutGroup>
  );
}

function SideFooter() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-white p-4">
      <div className="flex items-center gap-2 text-ink-900">
        <AnimIcon icon={FlaskConical} loop="float" hover="wiggle" className="h-4 w-4" />
        <span className="text-xs font-semibold">{t("common.sim")}</span>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-ink-300">{t("common.simNote")}</p>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 on-dark hidden w-64 flex-col justify-between bg-[#191923] px-4 py-6 lg:flex">
        <div>
          <Link href="/" className="mb-8 block px-2">
            <Logo dark />
          </Link>
          <NavLinks id="desktop" />
        </div>
        <SideFooter />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 on-dark flex w-72 flex-col justify-between bg-[#191923] px-4 py-6 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div>
                <div className="mb-8 flex items-center justify-between px-2">
                  <Logo dark />
                  <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-ink-300 " aria-label="Close menu">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <NavLinks id="mobile" onNavigate={() => setOpen(false)} />
              </div>
              <SideFooter />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <TopBar onMenu={() => setOpen(true)} />
        <main className="px-4 py-6 md:px-8 md:py-8">
          <motion.div key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

/** Dashboard top bar: floats into a pill on scroll, hides on scroll down, animated controls. */
function TopBar({ onMenu }: { onMenu: () => void }) {
  const { t, lang, setLang } = useI18n();
  const { state, toggle } = useSim();
  const path = usePathname();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [focus, setFocus] = useState(false);
  const [menu, setMenu] = useState<null | "bell" | "user">(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    if (y > 200 && y > prev + 4 && !menu && !focus) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  // ⌘K / Ctrl+K focuses search; Escape closes menus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHidden(false);
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setMenu(null);
    };
    const onClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  const current = NAV.find((n) => (n.href === "/dashboard" ? path === n.href : path.startsWith(n.href)));
  const recent = state.jobs.slice(0, 4);

  return (
    <motion.header
      className="sticky top-0 z-20"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: hidden ? -96 : 0, opacity: 1 }}
      transition={SPRING}
    >
      <motion.div
        ref={barRef}
        layout
        transition={SPRING}
        className={cn(
          "relative flex h-16 items-center gap-3 bg-white px-4 md:px-6",
          scrolled ? "mx-3 mt-3 rounded-2xl ring-1 ring-sky-200 md:mx-6" : "mx-0 mt-0 rounded-none border-b border-sky-200 md:px-8",
        )}
      >
        <motion.button whileTap={{ scale: 0.9 }} onClick={onMenu} className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </motion.button>

        {/* Breadcrumb with animated page title */}
        <div className="hidden items-center gap-1.5 text-sm lg:flex">
          <span className="text-ink-400">VisaDesk</span>
          <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
          <span className="relative inline-flex h-5 min-w-[6rem] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={current?.key ?? path}
                className="font-semibold text-ink-900"
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0 }}
                transition={SPRING}
              >
                {current ? t(current.key) : ""}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>

        {/* Search expands on focus */}
        <motion.div
          className="relative hidden flex-1 md:block"
          animate={{ maxWidth: focus ? 520 : 340 }}
          transition={SPRING}
        >
          <motion.span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" animate={{ rotate: focus ? 90 : 0, scale: focus ? 1.1 : 1 }} transition={SPRING}>
            <Search className="h-4 w-4" />
          </motion.span>
          <input
            ref={searchRef}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            placeholder={t("common.search")}
            className="h-10 w-full rounded-xl border border-sky-200 bg-ink-50 pl-9 pr-14 text-sm outline-none transition-colors focus:bg-white"
          />
          <AnimatePresence>
            {!focus && (
              <motion.kbd
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-sky-200 bg-white px-1.5 py-0.5 text-[10px] text-ink-400"
              >
                ⌘K
              </motion.kbd>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="ml-auto flex items-center gap-2">
          {/* Live / paused toggle */}
          <motion.button
            layout
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING}
            onClick={toggle}
            className={cn("flex items-center gap-2 overflow-hidden rounded-full px-3 py-1.5 text-xs font-medium transition-colors", state.running ? "bg-sky-300 text-white" : "bg-white text-navy ring-1 ring-sky-200")}
          >
            <span className="relative flex h-2 w-2">
              {state.running && <span className="absolute inset-0 rounded-full bg-white animate-pulse-ring" />}
              <span className={cn("relative h-2 w-2 rounded-full", state.running ? "bg-white" : "bg-sky-300")} />
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={state.running ? "on" : "off"} className="flex items-center gap-2" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={SPRING}>
                {state.running ? t("common.live") : t("common.paused")}
                {state.running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Language */}
          <div className="flex rounded-full p-0.5 text-xs font-semibold ring-1 ring-sky-200">
            {(["fr", "en"] as const).map((l) => (
              <motion.button whileTap={{ scale: 0.9 }} key={l} onClick={() => setLang(l)} className={cn("relative rounded-full px-2.5 py-1 uppercase transition-colors duration-200", lang === l ? "text-white" : "text-navy")}>
                {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-sky-300" transition={SPRING} />}
                <span className="relative">{l}</span>
              </motion.button>
            ))}
          </div>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setMenu((m) => (m === "bell" ? null : "bell"))}
              className={cn("relative rounded-xl p-2 transition-colors duration-200", menu === "bell" ? "bg-sky-300 text-white" : "text-ink-500 hover:bg-ink-100")}
              aria-label="Notifications"
            >
              <AnimIcon icon={Bell} loop="ring" hover="ring" className="h-5 w-5" />
              <span className="absolute right-2 top-2 flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-coral-500 animate-pulse-ring" />
                <span className="relative h-2 w-2 rounded-full bg-coral-500 ring-2 ring-white" />
              </span>
            </motion.button>
            <AnimatePresence>
              {menu === "bell" && (
                <Dropdown className="w-80">
                  <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">Activity</p>
                  {recent.map((j, i) => (
                    <motion.div key={j.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-ink-50" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: 0.03 * i }}>
                      <span className="h-2 w-2 shrink-0 rounded-full bg-sky-300" />
                      <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{j.id}</span>
                      <span className="text-[11px] text-ink-400">{t(`st.${j.status}` as never)}</span>
                    </motion.div>
                  ))}
                  <Link href="/dashboard/jobs" onClick={() => setMenu(null)} className="mt-1 block rounded-xl bg-sky-300 px-3 py-2 text-center text-xs font-medium text-white">
                    {t("nav.jobs")}
                  </Link>
                </Dropdown>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative hidden sm:block">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setMenu((m) => (m === "user" ? null : "user"))}
              className={cn("flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors duration-200", menu === "user" ? "ring-1 ring-sky-200" : "hover:bg-ink-100")}
            >
              <Avatar name="Abderrahmane Grainat" size={34} />
              <div className="hidden text-left leading-tight xl:block">
                <p className="text-sm font-medium">Abderrahmane G.</p>
                <p className="text-[11px] text-ink-400">Agency owner</p>
              </div>
              <motion.span animate={{ rotate: menu === "user" ? 180 : 0 }} transition={SPRING}>
                <ChevronDown className="h-4 w-4 text-ink-400" />
              </motion.span>
            </motion.button>
            <AnimatePresence>
              {menu === "user" && (
                <Dropdown className="w-56">
                  {[
                    { href: "/dashboard/settings", label: t("nav.settings"), icon: Settings },
                    { href: "/", label: "Sign out", icon: LogOut },
                  ].map((it, i) => (
                    <motion.div key={it.href} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: 0.04 * i }}>
                      <Link href={it.href} onClick={() => setMenu(null)} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-900 hover:bg-ink-50">
                        <it.icon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" />
                        {it.label}
                      </Link>
                    </motion.div>
                  ))}
                </Dropdown>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Scroll progress */}
        <motion.span
          className={cn("pointer-events-none absolute bottom-0 h-[2px] origin-left bg-sky-300", scrolled ? "inset-x-4" : "inset-x-0")}
          style={{ scaleX: progress, opacity: scrolled ? 1 : 0 }}
        />
      </motion.div>
    </motion.header>
  );
}

function Dropdown({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={cn("absolute right-0 top-[calc(100%+10px)] z-30 origin-top-right rounded-2xl bg-white p-2 ring-1 ring-sky-200", className)}
      initial={{ opacity: 0, scale: 0.92, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -4 }}
      transition={SPRING}
    >
      {children}
    </motion.div>
  );
}
