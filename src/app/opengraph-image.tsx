import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Healing Hands Clinic, Mazgaon, Mumbai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#283777", color: "#fff" }}>
        <div style={{ fontSize: 34, color: "#8dc63f", fontWeight: 700 }}>Healing Hands Clinic</div>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 20, lineHeight: 1.1 }}>Understanding minds.</div>
        <div style={{ fontSize: 72, fontWeight: 700, color: "#8dc63f", lineHeight: 1.1 }}>Nurturing potential.</div>
        <div style={{ fontSize: 30, marginTop: 36, color: "#d6dcf5" }}>Dr Adnan Colombowala · Psychiatry · Mazgaon, Mumbai</div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 18, background: "#8dc63f" }} />
      </div>
    ),
    size,
  );
}
