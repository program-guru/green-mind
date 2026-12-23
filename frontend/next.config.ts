import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The login cookie is SameSite=Strict and set by the API on localhost, so the
  // browser drops it on pages opened at 127.0.0.1. Send those to localhost in dev.
  async redirects() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "127.0.0.1" }],
        destination: "http://localhost:3001/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
