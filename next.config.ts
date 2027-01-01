import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds plain files into out/, so any static host can serve it. Nothing runs on a server.
  output: 'export',
  images: { unoptimized: true },
};

export default nextConfig;
