import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { conditions } from "@/content/conditions";
import { outreach } from "@/content/outreach";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about/", "/about/dr-adnan/", "/services/", "/conditions/", "/your-visit/", "/faqs/", "/community/", "/resources/", "/families/", "/referrals-and-talks/", "/contact/", "/privacy/", "/hi/", "/ur/",
    ...services.map((s) => `/services/${s.slug}/`),
    ...conditions.map((c) => `/conditions/${c.slug}/`),
    ...outreach.map((e) => `/community/${e.id}/`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}` }));
}
