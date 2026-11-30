import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Ember is a fully client-side MVP — the household lives in the browser.
  // Every route is prerendered at build time, so pages load instantly.
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
