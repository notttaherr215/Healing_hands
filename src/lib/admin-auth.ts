// One import for every staff page: sign-in session, Supabase fetch with the staff token, and the
// shell (sign-in gate, tabs, sign out). The parts live in src/lib/admin-session.ts and
// src/components/AdminShell.tsx; this file only re-exports them, so neither imports the other in a loop.
//
//   <AdminShell current="requests"><Page /></AdminShell>              server or client page
//   <AdminGate current="patients" idleMinutes={15}>{(s) => <Page session={s} />}</AdminGate>   client page
//   const res = await adminFetch("/rest/v1/table?select=*", { headers: { Prefer: "return=representation" } });

export {
  adminOnline,
  DEFAULT_IDLE_MINUTES,
  AdminAuthError,
  getSession,
  adminFetch,
  sendSignInLink,
  takeSessionFromLink,
  signOut,
  useAdminSession,
} from "./admin-session";
export type { AdminSession } from "./admin-session";
export { AdminShell, AdminGate, AdminNav, useStaffSession } from "@/components/AdminShell";
