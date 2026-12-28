import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The development database loads its own files from disk
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
