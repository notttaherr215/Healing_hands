import type { NextConfig } from "next";

// Static export: the whole site builds to plain HTML in /out, ready for
// Cloudflare Pages, Netlify or Vercel. Remove `output` when the backend
// (appointment requests, admin) is added in Phase 2.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
