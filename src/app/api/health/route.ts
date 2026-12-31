import { getHealthHandler } from "@/server/blog/container";

export const dynamic = "force-dynamic";

export const GET = async () => getHealthHandler()();
