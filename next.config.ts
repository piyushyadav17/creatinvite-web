import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Parent folder also has package-lock.json — keep Next rooted here
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/stories-list",
        destination: "/stories",
        permanent: true,
      },
      {
        source: "/stories-nav",
        destination: "/stories",
        permanent: true,
      },
      {
        source: "/testimonial-nav",
        destination: "/testimonials",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
