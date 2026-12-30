import { getLive, getPreview, listLive } from "./posts.mjs";

// GET /api/posts                      every published post, without its text
// GET /api/posts?slug=x               one published post
// GET /api/posts?slug=x&preview=token the waiting draft, for the preview link
export const handlePosts = async (request) => {
  if (request.method !== "GET")
    return Response.json({ error: "Method not allowed" }, { status: 405 });

  const params = new URL(request.url).searchParams;
  const slug = params.get("slug");
  const token = params.get("preview");
  const headers = {
    "Cache-Control": token
      ? "private, no-store"
      : "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
    // Netlify's cache must keep each post and preview link apart.
    "Netlify-Vary": "query=slug|preview",
  };

  try {
    if (!slug) return Response.json(await listLive(), { headers });
    const post = token ? await getPreview(slug, token) : await getLive(slug);
    return post
      ? Response.json(post, { headers })
      : Response.json(
          { error: "Not found" },
          { status: 404, headers: { "Cache-Control": "no-store" } },
        );
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something went wrong" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
};
