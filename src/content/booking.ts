// Ways to see Dr Adnan that are not a fixed place. Taher, 16 Dec 2026: "Online consultation is
// possible. Home visits also possible." Kept here, not in site.ts, so the booking form owns them.
// TODO-DOCTOR: confirm the days, the areas covered by home visits, and which video app is used.

export type BookingMode = { name: string; when: string; days: string[] };

const monToSat = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const bookingModes: BookingMode[] = [
  { name: "Online consultation", when: "Video call from home. We'll agree a time and send you a link.", days: monToSat },
  { name: "Home visit", when: "Dr Adnan comes to you, in Mumbai. We'll agree the area and time.", days: monToSat },
];

// How long a stored request is kept. Must match the cron job in supabase/booking.sql.
export const keepRequestsDays = 90;
