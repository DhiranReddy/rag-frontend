import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true, // required for static export if Next.js Image component is used
  },
};

export default nextConfig;
