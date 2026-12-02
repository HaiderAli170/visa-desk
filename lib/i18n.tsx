"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "en" | "fr";

const dict = {
  // nav
  "nav.overview": { en: "Overview", fr: "Vue d'ensemble" },
  "nav.clients": { en: "Clients", fr: "Clients" },
  "nav.queue": { en: "Booking queue", fr: "File de réservation" },
  "nav.slots": { en: "Slot monitor", fr: "Suivi des créneaux" },
  "nav.jobs": { en: "Jobs & logs", fr: "Tâches & journaux" },
  "nav.settings": { en: "Settings", fr: "Paramètres" },
  "nav.workspace": { en: "Workspace", fr: "Espace de travail" },
  "nav.system": { en: "System", fr: "Système" },
  "common.sim": { en: "Simulation mode", fr: "Mode simulation" },
  "common.simNote": { en: "Demo data · no connection to VFS", fr: "Données démo · aucune connexion à VFS" },
  "common.search": { en: "Search clients, passports, jobs…", fr: "Rechercher clients, passeports, tâches…" },
  "common.live": { en: "Live", fr: "En direct" },
  "common.paused": { en: "Paused", fr: "En pause" },
  "common.all": { en: "All", fr: "Tous" },
  "common.viewAll": { en: "View all", fr: "Tout voir" },
  "common.add": { en: "Add client", fr: "Ajouter un client" },
  "common.save": { en: "Save", fr: "Enregistrer" },
  "common.cancel": { en: "Cancel", fr: "Annuler" },
  "common.retry": { en: "Retry", fr: "Relancer" },
  "common.approve": { en: "Approve", fr: "Valider" },
  "common.cancelJob": { en: "Cancel job", fr: "Annuler" },
  "common.soon": { en: "Coming later", fr: "Bientôt" },
  "common.waitlist": { en: "Waitlist · no bot", fr: "Liste d'attente · sans bot" },
  "common.active": { en: "Active", fr: "Actif" },

  // statuses
  "st.queued": { en: "Queued", fr: "En file" },
  "st.watching": { en: "Watching", fr: "Surveillance" },
  "st.slot_found": { en: "Slot found", fr: "Créneau trouvé" },
  "st.booking": { en: "Booking", fr: "Réservation" },
  "st.review": { en: "Needs review", fr: "À valider" },
  "st.booked": { en: "Booked", fr: "Réservé" },
  "st.retrying": { en: "Retrying", fr: "Nouvel essai" },
  "st.failed": { en: "Failed", fr: "Échec" },

  // overview
  "ov.hello": { en: "Good morning, Abderrahmane", fr: "Bonjour, Abderrahmane" },
  "ov.sub": { en: "Here's what the booking desk is doing right now.", fr: "Voici l'activité du bureau de réservation en ce moment." },
  "ov.kpi.queue": { en: "Clients in queue", fr: "Clients en file" },
  "ov.kpi.booked": { en: "Booked this week", fr: "Réservés cette semaine" },
  "ov.kpi.slots": { en: "Open slots seen today", fr: "Créneaux vus aujourd'hui" },
  "ov.kpi.speed": { en: "Avg. slot → booking", fr: "Délai créneau → réservation" },
  "ov.feed": { en: "Live slot feed", fr: "Flux des créneaux" },
  "ov.activity": { en: "Checks per hour", fr: "Vérifications par heure" },
  "ov.weekly": { en: "Bookings this week", fr: "Réservations de la semaine" },
  "ov.centers": { en: "Centres", fr: "Centres" },
  "ov.queuePreview": { en: "Next in queue", fr: "Prochains dans la file" },
  "ov.reviewTitle": { en: "Waiting for your approval", fr: "En attente de votre validation" },

  // clients
  "cl.title": { en: "Client records", fr: "Dossiers clients" },
  "cl.sub": { en: "Walk-in customers your team is booking for.", fr: "Les clients pour lesquels votre équipe réserve." },
  "cl.name": { en: "Client", fr: "Client" },
  "cl.passport": { en: "Passport", fr: "Passeport" },
  "cl.dest": { en: "Destination", fr: "Destination" },
  "cl.center": { en: "Centre", fr: "Centre" },
  "cl.visa": { en: "Visa type", fr: "Type de visa" },
  "cl.window": { en: "Date window", fr: "Période souhaitée" },
  "cl.agent": { en: "Agent", fr: "Agent" },
  "cl.status": { en: "Status", fr: "Statut" },
  "cl.phone": { en: "Phone", fr: "Téléphone" },
  "cl.travelers": { en: "Travellers", fr: "Voyageurs" },
  "cl.priority": { en: "Priority", fr: "Priorité" },
  "cl.urgent": { en: "Urgent", fr: "Urgent" },
  "cl.normal": { en: "Normal", fr: "Normal" },
  "cl.expiry": { en: "Passport expiry", fr: "Expiration passeport" },
  "cl.notes": { en: "Notes", fr: "Notes" },
  "cl.earliest": { en: "Earliest date", fr: "Date au plus tôt" },
  "cl.latest": { en: "Latest date", fr: "Date au plus tard" },
  "cl.newTitle": { en: "New client", fr: "Nouveau client" },
  "cl.newSub": { en: "The client is added to the booking queue right away.", fr: "Le client est ajouté immédiatement à la file." },

  // queue
  "q.title": { en: "Booking queue", fr: "File de réservation" },
  "q.sub": { en: "Every client moves through the same pipeline. Urgent clients get slots first.", fr: "Chaque client suit le même parcours. Les urgents passent en premier." },

  // slots
  "sl.title": { en: "Slot monitor", fr: "Suivi des créneaux" },
  "sl.sub": { en: "Availability per country and centre, refreshed by the (simulated) monitor.", fr: "Disponibilités par pays et centre, actualisées par le moniteur (simulé)." },
  "sl.next": { en: "Next 5 weeks", fr: "5 prochaines semaines" },
  "sl.lastCheck": { en: "Last check", fr: "Dernière vérif." },
  "sl.interval": { en: "Interval", fr: "Intervalle" },
  "sl.open": { en: "open", fr: "libres" },
  "sl.closed": { en: "Closed", fr: "Fermé" },
  "sl.none": { en: "No slots", fr: "Aucun" },
  "sl.matching": { en: "Clients matching", fr: "Clients compatibles" },
  "sl.countries": { en: "Countries", fr: "Pays" },

  // jobs
  "jb.title": { en: "Jobs & logs", fr: "Tâches & journaux" },
  "jb.sub": { en: "Every booking attempt, retry and error, with a full audit trail.", fr: "Chaque tentative, nouvel essai et erreur, avec historique complet." },
  "jb.job": { en: "Job", fr: "Tâche" },
  "jb.attempts": { en: "Attempts", fr: "Essais" },
  "jb.slot": { en: "Slot", fr: "Créneau" },
  "jb.ref": { en: "Reference", fr: "Référence" },
  "jb.account": { en: "Account", fr: "Compte" },
  "jb.updated": { en: "Updated", fr: "Mis à jour" },
  "jb.logs": { en: "Engine log", fr: "Journal du moteur" },

  // settings
  "se.title": { en: "Settings", fr: "Paramètres" },
  "se.sub": { en: "Configure the monitor, accounts and team.", fr: "Configurer le moniteur, les comptes et l'équipe." },
  "se.monitor": { en: "Monitor", fr: "Moniteur" },
  "se.interval": { en: "Check interval", fr: "Intervalle de vérification" },
  "se.hitl": { en: "Human approval before booking", fr: "Validation humaine avant réservation" },
  "se.hitlSub": { en: "An agent confirms each slot before the engine books it.", fr: "Un agent confirme chaque créneau avant la réservation." },
  "se.retries": { en: "Max retries per job", fr: "Essais max par tâche" },
  "se.quiet": { en: "Respect centre hours (Sun–Thu, 08:30–16:00)", fr: "Respecter les horaires (dim–jeu, 08h30–16h00)" },
  "se.accounts": { en: "Operator accounts", fr: "Comptes opérateur" },
  "se.team": { en: "Team", fr: "Équipe" },
  "se.countries": { en: "Countries", fr: "Pays" },
  "se.lang": { en: "Language", fr: "Langue" },
} as const;

export type DictKey = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey) => string }>({
  lang: "en",
  setLang: () => {},
  t: (k) => dict[k].en,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vd-lang");
      if (saved === "fr" || saved === "en") setLangState(saved);
    } catch {}
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("vd-lang", l);
    } catch {}
    document.documentElement.lang = l;
  }, []);
  const t = useCallback((k: DictKey) => dict[k][lang], [lang]);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
