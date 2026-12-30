import { handleMcp } from "../../server/mcp.mjs";

export default (request) => handleMcp(request);

export const config = { path: "/api/mcp" };
