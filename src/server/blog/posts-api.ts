import type { Blog } from "./blog";

const notFound = () =>
  Response.json(
    { error: "Not found" },
    { status: 404, headers: { "Cache-Control": "no-store" } },
  );

const failed = () =>
  Response.json(
    { error: "Something went wrong" },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );

const headersFor = (token: string | null) => ({
  "Cache-Control": token
    ? "private, no-store"
    : "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
  // Netlify's cache must keep each post and preview link apart.
  "Netlify-Vary": "query=slug|preview",
});

// GET /api/posts                      every published post, without its text
// GET /api/posts?slug=x               one published post
// GET /api/posts?slug=x&preview=token the waiting draft, for the preview link
export const createPostsHandler =
  (blog: Pick<Blog, "listLive" | "getLive" | "getPreview">) =>
  async (request: Request): Promise<Response> => {
    const params = new URL(request.url).searchParams;
    const slug = params.get("slug");
    const token = params.get("preview");
    const headers = headersFor(token);

    try {
      if (!slug) return Response.json(await blog.listLive(), { headers });
      const post = token
        ? await blog.getPreview(slug, token)
        : await blog.getLive(slug);
      return post ? Response.json(post, { headers }) : notFound();
    } catch (error) {
      console.error(error);
      return failed();
    }
  };
