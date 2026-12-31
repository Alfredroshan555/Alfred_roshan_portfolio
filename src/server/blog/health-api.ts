import type { Blog } from "./blog";

interface HealthOptions {
  storage: string;
  getBlog: () => Promise<Pick<Blog, "listLive">>;
}

// GET /api/health  which storage is in use, and whether it answers
export const createHealthHandler =
  ({ storage, getBlog }: HealthOptions) =>
  async (): Promise<Response> => {
    const headers = { "Cache-Control": "no-store" };
    try {
      const posts = (await (await getBlog()).listLive()).length;
      return Response.json({ status: "ok", storage, posts }, { headers });
    } catch (error) {
      // The reason may name the database, so it only goes to the log.
      console.error(error);
      return Response.json({ status: "error", storage }, { status: 503, headers });
    }
  };
