import { getBlog } from "@/server/blog/container";
import { createPostsHandler } from "@/server/blog/posts-api";

export const GET = async (request: Request) =>
  createPostsHandler(await getBlog())(request);
