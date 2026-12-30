import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cookie-based auth reads the session on every request. Cache Components
  // would force extra Suspense boundaries around that work, so this app
  // keeps the simpler request-time rendering model.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
