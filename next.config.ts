import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/parties",
        destination: "/birthday-parties",
        permanent: true,
      },
      {
        source: "/menu",
        destination: "/cafe",
        permanent: true,
      },
      {
        source: "/menus",
        destination: "/cafe",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
