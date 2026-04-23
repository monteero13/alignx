import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Remove Next.js middleware body limit (default 10MB) to allow large ontology uploads
    proxyClientMaxBodySize: 500 * 1024 * 1024, // 500 MB — effectively unlimited for ontology files
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://backend:8000/:path*',
      },
    ];
  },
};

export default nextConfig;
