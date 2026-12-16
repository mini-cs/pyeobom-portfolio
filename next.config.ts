import type { NextConfig } from "next";

// Static export: cacheComponents / partialPrefetching are not supported with output "export" (Next.js static exports guide).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
