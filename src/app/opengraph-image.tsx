import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when a link to the site is shared (WhatsApp, Instagram, email).
// Light and spacious, like the site. Fonts are static instances of the site's own fonts (SIL OFL 1.1),
// made from src/app/fonts with fontTools, because the image renderer cannot read woff2.
export const dynamic = "force-static";
export const alt = "Healing Hands, a mental health hub in Mazgaon, Mumbai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo =
  "data:image/svg+xml;base64," +
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#283777"/><path d="M27 14h10v8h8v10h-8v8H27v-8h-8V22h8z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M31 18h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="none" stroke="#8dc63f" stroke-width="3" stroke-linejoin="round"/><path d="M10 40c6 0 10 2 14 5h12c3 0 3 4 0 4h-9 11c4 0 9-4 14-9 2-2 5 0 3 3-5 6-11 12-19 12H18l-8-4z" fill="#fff"/></svg>',
  ).toString("base64");

export default async function OgImage() {
  const dir = join(process.cwd(), "src/assets/og");
  const [display, body] = await Promise.all([readFile(join(dir, "outfit-600.ttf")), readFile(join(dir, "source-sans-3-400.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", fontFamily: "Source Sans 3" }}>
        <div style={{ position: "absolute", right: -140, top: -140, width: 560, height: 560, borderRadius: 999, background: "#f1f8e7" }} />
        <div style={{ position: "absolute", right: 60, top: 60, width: 300, height: 300, borderRadius: 999, border: "3px solid #dcecc6" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px 64px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <img src={logo} width={72} height={72} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Outfit", fontSize: 36, color: "#1b2350" }}>Healing Hands</div>
              <div style={{ fontSize: 22, color: "#5a6282" }}>Mental health &amp; neurodevelopmental care</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Outfit", fontSize: 76, color: "#1b2350", lineHeight: 1.08, letterSpacing: -1.5 }}>Understanding minds.</div>
            <div style={{ fontFamily: "Outfit", fontSize: 76, color: "#1b2350", lineHeight: 1.08, letterSpacing: -1.5 }}>Nurturing potential.</div>
            <div style={{ width: 120, height: 6, borderRadius: 6, background: "#8dc63f", marginTop: 28 }} />
          </div>
          <div style={{ fontSize: 27, color: "#5a6282" }}>A mental health hub in Mazgaon, Mumbai, founded by Dr Adnan Colombowala</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Outfit", data: display, weight: 600, style: "normal" },
        { name: "Source Sans 3", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
