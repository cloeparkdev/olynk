import type { NextConfig } from "next";

// Nadie puede meter tu página o tu panel dentro de otro sitio (clickjacking).
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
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
