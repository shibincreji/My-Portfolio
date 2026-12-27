import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // Static HTML export: `next build` writes the whole site to `out/`,
  // which Netlify publishes as plain files. No server, no functions.
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Case studies are MDX files in src/content/work, imported as components.
const withMDX = createMDX({});

export default withMDX(nextConfig);
