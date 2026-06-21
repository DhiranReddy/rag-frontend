import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow cross-origin fetch to the FastAPI backend during development
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
};

export default nextConfig;
