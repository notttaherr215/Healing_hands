// Brand artwork drawn in SVG so the site needs no image files yet.
// TODO: replace <Logo> with the designer's original logo file (public/logo.svg) when available.

export function Logo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#283777" />
      <path d="M27 14h10v8h8v10h-8v8H27v-8h-8V22h8z" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="M31 18h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="none" stroke="#8dc63f" strokeWidth="3" strokeLinejoin="round" />
      <path d="M10 40c6 0 10 2 14 5h12c3 0 3 4 0 4h-9 11c4 0 9-4 14-9 2-2 5 0 3 3-5 6-11 12-19 12H18l-8-4z" fill="#fff" />
    </svg>
  );
}

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 400 400" role="img" aria-label="An open hand holding a medical cross, the Healing Hands emblem">
      <defs>
        <radialGradient id="glow" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#3b4c98" />
          <stop offset="1" stopColor="#283777" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="palm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe5fb" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="190" r="190" fill="url(#glow)" />
      {[150, 118, 86].map((r, i) => (
        <circle key={r} cx="200" cy="180" r={r} fill="none" stroke="#8dc63f" strokeOpacity={0.18 + i * 0.1} strokeWidth="1.5" strokeDasharray={i === 0 ? "2 8" : undefined} />
      ))}
      {/* cross, two offset outlines as on the clinic card */}
      <g strokeLinejoin="round" fill="none" strokeWidth="9">
        <path d="M168 92h44v36h36v44h-36v36h-44v-36h-36v-44h36z" stroke="#ffffff" />
        <path d="M186 110h44v36h36v44h-36v36h-44v-36h-36v-44h36z" stroke="#8dc63f" />
      </g>
      {/* shadow under the hand */}
      <ellipse cx="208" cy="338" rx="118" ry="10" fill="#1c2757" opacity=".6" />
      {/* open hand */}
      <path
        d="M70 250c26-4 50 2 72 16l34 0c14 0 16 20 0 20h-46 58c18 0 40-14 62-36l26-26c10-10 26 2 16 16l-40 48c-22 26-50 44-86 44H122l-52-22z"
        fill="url(#palm)"
      />
      <path d="M176 286h-46" stroke="#283777" strokeWidth="4" strokeLinecap="round" opacity=".35" />
      <path d="M252 250l22-22m-6 34l26-26m-10 40l26-26" stroke="#8dc63f" strokeWidth="4" strokeLinecap="round" opacity=".9" />
    </svg>
  );
}

export function Wave({ fill = "var(--bg)" }: { fill?: string }) {
  return (
    <svg className="wave" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 64C240 10 520 0 760 30s460 70 680 20v50H0z" fill="#8dc63f" />
      <path d="M0 80C260 34 520 26 760 52s440 54 680 18v30H0z" fill={fill} />
    </svg>
  );
}

const paths: Record<string, string> = {
  child: "M24 14a5 5 0 1 0 0-.01M16 40l4-14h8l4 14M18 30l-6-4M30 30l6-4",
  puzzle: "M12 14h10a4 4 0 1 1 8 0h6v10a4 4 0 1 1 0 8v8H12V30a4 4 0 1 0 0-8z",
  adult: "M24 12a6 6 0 1 0 0 .01M12 40c0-8 5-13 12-13s12 5 12 13",
  path: "M10 38c10 0 8-12 16-12s8-12 14-12M34 10l6 4-6 4",
  elder: "M22 12a5 5 0 1 0 0 .01M14 40l4-16h8l2 8M30 24v16M26 24h6",
  woman: "M24 10a6 6 0 1 0 0 .01M24 22c-7 0-10 8-10 18h20c0-10-3-18-10-18z",
  talk: "M8 12h22v14H18l-6 6v-6H8zM34 18h6v14h-4v5l-5-5h-9",
  wave: "M6 24h8l4-10 6 20 6-16 4 6h8",
};

export function Icon({ name, size = 30 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] ?? paths.adult} />
    </svg>
  );
}
