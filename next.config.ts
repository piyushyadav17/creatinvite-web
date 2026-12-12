import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Parent folder also has package-lock.json — keep Next rooted here
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/templates/*/og": ["./public/images/invite/luxe-v3/*.svg"],
    "/occasions/*/og": ["./public/images/invite/luxe-v3/*.svg"],
  },
  turbopack: {
    root: path.join(__dirname),
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      ...["admin","account","dashboard","login","register","forgot-password","reset-password","auth","create","editor","preview","resume","invitation","i","support"].map(route=>({source:"/"+route+"/:path*",headers:noindex})),
      ...(process.env.VERCEL_ENV === "preview" ? [{source:"/:path*",headers:noindex}] : []),
    ];
  },
};

export default nextConfig;
