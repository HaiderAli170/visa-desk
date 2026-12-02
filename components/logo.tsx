export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a4b8a0" />
          <stop offset="1" stopColor="#5d785c" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#lg-a)" />
      <path d="M11 22.5 29 13l-5.5 16-4.2-6.3L11 22.5Z" fill="white" />
      <path d="m19.3 22.7 4.2-4.2" stroke="#4a6149" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={dark ? "text-white" : "text-ink-900"}>
        <span className="block text-[17px] font-semibold leading-none tracking-tight">VisaDesk</span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${dark ? "text-lagoon-400" : "text-lagoon-600"}`}>Booking suite</span>
      </span>
    </span>
  );
}
