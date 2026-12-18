import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  // The stationery is shown small: it is served resized, at a high quality (see CalibratedPen).
  images: { qualities: [75, 92] },
};

// MDX files are imported from src/content; they are not used as route files.
const withMDX = createMDX({});

export default withMDX(nextConfig);
