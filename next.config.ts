import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // small Docker image
  turbopack: {
    rules: {
      // Tailwind CSS v4 loader (see node_modules/next/dist/docs/app/getting-started/css.md)
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
