import type { Metadata } from "next";
import { RxPrint } from "@/components/RxSheet";

// Printable prescription on the clinic letterhead (/admin/prescription/?id=...). Staff only.
export const metadata: Metadata = {
  title: "Prescription (clinic staff)",
  description: "Printable prescription for Healing Hands clinic staff.",
  robots: { index: false, follow: false },
};

export default function PrescriptionPage() {
  return (
    <section className="band rx-page">
      <div className="wrap">
        <h1 className="sr-only">Prescription</h1>
        <RxPrint />
      </div>
    </section>
  );
}
