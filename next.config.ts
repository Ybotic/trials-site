import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ybot.wf forwards this path here.
  basePath: "/trials",
  redirects: async () => [{ source: "/", destination: "/trials", basePath: false, permanent: false }],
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
