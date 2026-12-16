import type { Metadata } from "next";
import { PageHeader } from "@/components/Blocks";
import { AdminLetterhead } from "@/components/AdminLetterhead";

export const metadata: Metadata = {
  title: "Letterhead (clinic staff)",
  description: "Prescription letterhead settings for Healing Hands clinic staff.",
  robots: { index: false, follow: false },
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Letterhead and activity" lead="The details printed on every prescription." />
      <section className="band rec-band">
        <div className="wrap">
          <AdminLetterhead />
        </div>
      </section>
    </>
  );
}
