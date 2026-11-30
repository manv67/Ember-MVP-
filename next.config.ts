import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Ember is a fully client-side MVP — the household lives in the browser.
  // A static export deploys anywhere, instantly, with no server needed.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
