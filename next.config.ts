import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
  },
  experimental: {
    // La foto de perfil admite hasta 2 MB; el límite por defecto es 1 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
