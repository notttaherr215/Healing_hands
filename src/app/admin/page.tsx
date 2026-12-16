import type { Metadata } from "next";
import { PageHeader } from "@/components/Blocks";
import { AdminShell } from "@/components/AdminShell";
import { AdminRequests } from "@/components/AdminRequests";

// Private page for clinic staff. Not linked anywhere, kept out of search engines and the sitemap.
// The page itself is public HTML with no data in it; requests load only after a staff member signs
// in, and Supabase row-level security (supabase/booking.sql) refuses anyone not in booking_admins.
export const metadata: Metadata = {
  title: "Appointment requests (clinic staff)",
  description: "Sign-in page for Healing Hands clinic staff to see and manage appointment requests.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Appointment requests" lead="For clinic staff only." />
      <section className="band">
        <div className="wrap">
          <AdminShell current="requests"><AdminRequests /></AdminShell>
        </div>
      </section>
    </>
  );
}
