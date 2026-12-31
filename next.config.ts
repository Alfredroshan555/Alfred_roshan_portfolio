import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite is the development database. It loads its own WebAssembly files, so
  // it has to run from node_modules instead of being bundled.
  serverExternalPackages: ["@electric-sql/pglite"],

  // Published posts are read from disk at run time, so they ship with the server.
  outputFileTracingIncludes: { "/**": ["./content/blogs/*.md"] },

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
