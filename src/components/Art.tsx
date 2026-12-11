// Brand artwork drawn in SVG, so the site needs no illustration files.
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

// Hand-drawn line art in the brand colours. Lines carry pathLength="1" so CSS can draw them on
// (see .draw in globals.css); with reduced motion, or without CSS animation, they simply show.

/** Home hero: a calm profile with a sprout growing from it, inside a soft lime arc. */
export function HeroLine() {
  return (
    <svg className="line-art hero-line" viewBox="0 0 420 500" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="halo" d="M60 300 C20 230 60 120 170 96 C250 80 330 120 360 200 C380 260 360 330 300 360" stroke="#eaf4dc" strokeWidth="26" pathLength="1" />
      <g stroke="#283777" strokeWidth="3">
        <path
          className="draw"
          pathLength="1"
          d="M232 486 C230 452 236 424 250 404 C258 394 268 388 270 378 C271 370 266 364 260 362 C270 360 276 352 270 346 C266 344 264 341 268 338 C276 334 278 326 270 320 C266 317 268 314 276 312 C288 309 298 306 298 298 C298 292 292 288 288 282 C280 268 272 252 270 240 C268 226 266 210 258 194 C242 156 210 128 172 126 C116 124 80 170 82 236 C84 300 122 338 142 380 C154 408 156 448 150 486"
        />
        <path className="draw late" pathLength="1" d="M242 250 C248 256 258 256 263 250" />
        <path className="draw late" pathLength="1" d="M168 252 C156 256 154 276 168 284" />
      </g>
      <g className="sprout" stroke="#8dc63f" strokeWidth="3">
        <path d="M178 126 C178 98 184 72 198 46" />
        <path d="M186 86 C166 78 144 82 134 98 C154 106 174 102 186 86Z" />
        <path d="M192 64 C208 46 236 42 252 52 C238 70 210 74 192 64Z" />
        <path d="M196 50 C194 34 200 20 212 14 C216 28 210 42 196 50Z" />
      </g>
    </svg>
  );
}

/** Landing hero: a calm profile with a loosely drawn brain, and small sparks where thoughts start. */
export function MindLine() {
  return (
    <svg className="line-art mind-line" viewBox="40 60 300 440" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle className="halo" cx="180" cy="230" r="128" stroke="#eef6e3" strokeWidth="22" pathLength="1" />
      <g stroke="#283777" strokeWidth="3">
        <path
          className="draw"
          pathLength="1"
          d="M232 486 C230 452 236 424 250 404 C258 394 268 388 270 378 C271 370 266 364 260 362 C270 360 276 352 270 346 C266 344 264 341 268 338 C276 334 278 326 270 320 C266 317 268 314 276 312 C288 309 298 306 298 298 C298 292 292 288 288 282 C280 268 272 252 270 240 C268 226 266 210 258 194 C242 156 210 128 172 126 C116 124 80 170 82 236 C84 300 122 338 142 380 C154 408 156 448 150 486"
        />
        <path className="draw late" pathLength="1" d="M242 250 C248 256 258 256 263 250" />
      </g>
      <g className="brain" transform="translate(28 34) scale(.8)" stroke="#283777" strokeWidth="3.4">
        <path
          className="draw late"
          pathLength="1"
          d="M120 230 C104 222 102 198 118 188 C112 170 128 154 148 158 C156 142 180 138 194 150 C208 140 232 146 236 164 C254 166 262 186 252 200 C264 212 258 236 240 238 C236 254 216 262 202 252 C190 264 166 262 160 248 C142 256 122 248 120 230 Z"
        />
        <path className="draw late" pathLength="1" d="M150 176 C160 170 172 178 168 190 C166 200 178 206 188 200" />
        <path className="draw late" pathLength="1" d="M206 166 C200 180 212 190 224 182" />
        <path className="draw late" pathLength="1" d="M128 208 C148 202 172 210 196 198 C206 194 216 196 222 204" />
        <path className="draw late" pathLength="1" d="M140 226 C150 222 160 228 158 238" />
        <path className="draw late" pathLength="1" d="M190 226 C202 218 220 222 220 234" />
        <path className="draw late" pathLength="1" d="M204 254 C208 266 210 276 206 290" />
      </g>
      <g className="sparks" fill="#8dc63f">
        <circle cx="146" cy="176" r="5" />
        <circle cx="210" cy="168" r="5" />
        <circle cx="134" cy="222" r="5" />
        <circle cx="200" cy="216" r="5" />
        <circle cx="172" cy="196" r="5" />
      </g>
    </svg>
  );
}

/** A cosy corner: armchair, blanket, cushion, a cup of tea and a lamp. */
export function CosyCorner() {
  return (
    <svg className="line-art cosy" viewBox="0 0 520 380" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M40 344 C120 332 380 332 480 344" stroke="#d6e2f2" strokeWidth="3" />
      <g stroke="#283777" strokeWidth="3">
        <path className="draw" pathLength="1" d="M470 334 L470 120 C470 90 440 78 420 84" />
        <path className="draw" pathLength="1" d="M396 84 L444 84 L432 108 L408 108 Z M450 334 L490 334" />
        <path className="draw" pathLength="1" d="M110 300 L110 176 C110 128 138 104 186 104 L276 104 C324 104 352 128 352 176 L352 300" />
        <path className="draw" pathLength="1" d="M80 216 C80 196 92 186 110 186 C128 186 140 196 140 216 L140 300" />
        <path className="draw" pathLength="1" d="M382 216 C382 196 370 186 352 186 C334 186 322 196 322 216 L322 300" />
        <path className="draw" pathLength="1" d="M80 216 L80 300 C80 306 84 310 90 310 L372 310 C378 310 382 306 382 300 L382 216" />
        <path className="draw" pathLength="1" d="M140 258 C190 248 272 248 322 258" />
        <path d="M100 310 L94 336 M362 310 L368 336" />
        <path className="draw" pathLength="1" d="M16 250 L74 250 M26 250 L26 334 M64 250 L64 334" />
        <path className="draw" pathLength="1" d="M30 250 L30 228 C30 222 58 222 58 228 L58 250 M58 232 C68 232 68 244 58 244" />
      </g>
      <g className="sprout" stroke="#8dc63f" strokeWidth="3">
        <path d="M412 120 L402 140 M420 122 L420 146 M428 120 L438 140" />
        <path d="M322 212 C330 230 336 262 330 300 L350 304 C356 270 352 236 346 210" />
        <path d="M332 240 L348 242 M330 270 L350 272" strokeWidth="2" />
        <path d="M176 248 C166 214 172 176 200 166 C228 158 258 166 266 186 C276 210 272 232 262 248" />
        <path className="steam" d="M38 212 C32 202 44 196 38 186 M50 212 C44 202 56 196 50 186" />
      </g>
    </svg>
  );
}

/** A long, loose line that flows behind a section. */
export function FlowLine({ className = "" }: { className?: string }) {
  return (
    <svg className={`flow-line ${className}`} viewBox="0 0 1200 160" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path
        className="draw slow"
        pathLength="1"
        d="M-10 120 C140 40 260 40 360 96 C440 140 520 150 600 110 C680 70 700 20 650 18 C600 16 610 92 700 116 C800 142 920 60 1020 70 C1100 78 1160 110 1210 96"
        stroke="#8dc63f"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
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
  mail: "M8 13h32v23H8zM8 13l16 13 16-13",
  instagram: "M15 8h18a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7zM24 17a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM33.5 14.5v.01",
  chat: "M24 8a16 16 0 0 0-13.6 24.4L8 40l7.8-2.3A16 16 0 1 0 24 8z",
  phone: "M14 8h7l3 8-4 3a20 20 0 0 0 9 9l3-4 8 3v7a4 4 0 0 1-4 4A30 30 0 0 1 10 12a4 4 0 0 1 4-4z",
  network: "M24 9a4 4 0 1 0 0 .01M11 35a4 4 0 1 0 0 .01M37 35a4 4 0 1 0 0 .01M24 13v9M24 22l-10 10M24 22l10 10",
  family: "M17 13a5 5 0 1 0 0 .01M32 18a4 4 0 1 0 0 .01M8 40c0-8 4-14 9-14s9 6 9 14M26 40c0-6 3-11 6-11s7 4 7 11",
  school: "M6 18l18-8 18 8-18 8zM14 22v10c0 3 5 6 10 6s10-3 10-6V22",
  heart: "M24 40S8 30 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z",
};

export function Icon({ name, size = 30 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] ?? paths.adult} />
    </svg>
  );
}
