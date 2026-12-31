import { getMcpHandler } from "@/server/blog/container";

const handle = async (request: Request) => (await getMcpHandler())(request);

export { handle as DELETE, handle as GET, handle as POST };
