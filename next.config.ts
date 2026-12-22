import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // The kitchen's pictures: used from the cache at once, and checked for changes behind the scenes.
        source: "/kitchen/table/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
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
