import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
};

// MDX files are imported from src/content; they are not used as route files.
const withMDX = createMDX({});

export default withMDX(nextConfig);
