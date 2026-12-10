import type { NextConfig } from "next";

// Backend origin, e.g. https://<random>.trycloudflare.com (no /api, no trailing slash).
// When set, this site forwards /api/* to it, so the browser only ever talks to this site:
// the SameSite=Strict refresh cookie keeps working and no CORS is needed.
// Read at build time: change it on Vercel, then redeploy.
const API_ORIGIN = process.env.API_ORIGIN?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "standalone", // small Docker image
  turbopack: {
    rules: {
      // Tailwind CSS v4 loader (see node_modules/next/dist/docs/app/getting-started/css.md)
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
  async rewrites() {
    if (!API_ORIGIN) return [];
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
};

export default nextConfig;
