import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects: async () => [
    { source: "/blog", destination: "/blogs", permanent: true },
  ],

  // Draft previews get a route of their own, so posts can stay static.
  rewrites: async () => ({
    beforeFiles: [
      {
        source: "/blogs/:slug",
        has: [{ type: "query", key: "preview" }],
        destination: "/preview/:slug",
      },
    ],
    afterFiles: [],
    fallback: [],
  }),
};

export default nextConfig;
