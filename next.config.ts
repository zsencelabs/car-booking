import type { NextConfig } from "next";

/** Hosts that serve uploaded photos: the API's /media/*, plus a CDN / R2 domain if one is set. */
const mediaHosts = [process.env.API_URL && `${process.env.API_URL.replace(/\/+$/, "")}/media/**`, process.env.MEDIA_PUBLIC_URL && `${process.env.MEDIA_PUBLIC_URL.replace(/\/+$/, "")}/**`]
  .filter((u): u is string => !!u)
  .map((u) => new URL(u));

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: { remotePatterns: mediaHosts },
  // Vehicle class photos go through a Server Action; the browser shrinks them first, this is the backstop.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
