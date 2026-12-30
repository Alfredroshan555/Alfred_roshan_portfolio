import { handlePosts } from "../../server/posts-api.mjs";

export default (request) => handlePosts(request);

export const config = { path: "/api/posts" };
