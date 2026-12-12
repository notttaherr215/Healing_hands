import type { Metadata } from "next";
import { LanguagePage } from "@/components/LanguagePage";
import { langPage } from "@/content/languages";

const l = langPage("ur");

export const metadata: Metadata = { title: l.title, description: l.description };

export default function Page() {
  return <LanguagePage l={l} />;
}
