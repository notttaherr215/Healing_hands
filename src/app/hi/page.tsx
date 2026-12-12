import type { Metadata } from "next";
import { LanguagePage } from "@/components/LanguagePage";
import { langPage, languageAlternates } from "@/content/languages";

const l = langPage("hi");

export const metadata: Metadata = { title: l.title, description: l.description, alternates: languageAlternates("/hi/") };

export default function Page() {
  return <LanguagePage l={l} />;
}
