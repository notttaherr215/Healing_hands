// Tabs shown at the top of every /admin/ page (AdminNav). Add a page here when you add one under
// src/app/admin/. `id` is what a page passes as <AdminShell current="...">.
export type AdminTab = { id: string; href: string; label: string };

export const adminNav: AdminTab[] = [
  { id: "requests", href: "/admin/", label: "Requests" },
  // Clinic records thread adds: { id: "patients", href: "/admin/patients/", label: "Patients" },
  //                             { id: "settings", href: "/admin/settings/", label: "Letterhead" },
];
