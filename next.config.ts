import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Discord domain verification (public/.well-known/discord) has no extension,
        // so serve it as plain text instead of a download.
        source: "/.well-known/discord",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ];
  },
};

export default nextConfig;
