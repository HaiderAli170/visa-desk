# VisaDesk — agency booking suite (pitch demo)

Internal visa-appointment desk for a travel agency in Algeria. **Prototype only**: all data is mock data and the booking engine is a client-side simulation. Nothing in this repo contacts VFS Global.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · GSAP (ScrollTrigger, MotionPath) · Motion · Poppins · lucide-react

## Run
```bash
npm install
npm run dev      # http://localhost:3000
```

## Pages
- `/` landing page (FR/EN)
- `/dashboard` overview: KPIs, approvals, live slot feed, centres
- `/dashboard/clients` client records, add-client drawer, client file
- `/dashboard/queue` pipeline board (queued → watching → review → booking → booked/failed)
- `/dashboard/slots` slot monitor per country and centre, availability calendar
- `/dashboard/jobs` job table with retry state + engine log
- `/dashboard/settings` interval, human approval, retries, accounts, team, countries

Mock data: `lib/data.ts`. Simulated engine: `lib/sim.tsx`. Translations: `lib/i18n.tsx`.
