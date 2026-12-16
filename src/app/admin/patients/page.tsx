import type { Metadata } from "next";
import { PageHeader } from "@/components/Blocks";
import { AdminRecords } from "@/components/AdminRecords";

// Private page for the doctor. The HTML holds no data; records load only after sign-in, and
// supabase/records.sql refuses anyone who is not in clinic_clinicians.
export const metadata: Metadata = {
  title: "Patients (clinic staff)",
  description: "Patient records for Healing Hands clinic staff.",
  robots: { index: false, follow: false },
};

export default function PatientsPage() {
  return (
    <>
      <PageHeader title="Patients" lead="Confidential. For Dr Adnan and clinic staff only." />
      <section className="band rec-band">
        <div className="wrap">
          <AdminRecords />
        </div>
      </section>
    </>
  );
}
