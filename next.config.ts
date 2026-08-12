import type { NextConfig } from "next";

const githubPages = process.env.GITHUB_PAGES === "true";
const githubPagesBasePath = githubPages ? "/kunduz-kabab-website" : "";

const nextConfig: NextConfig = {
  basePath: githubPagesBasePath,
  assetPrefix: githubPagesBasePath || undefined,
  images: {
    unoptimized: githubPages,
  },
  env: {
    NEXT_PUBLIC_SITE_BASE_PATH: githubPagesBasePath,
  },
};

export default nextConfig;
