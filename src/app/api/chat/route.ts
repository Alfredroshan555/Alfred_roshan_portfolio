import { getChatHandler } from "@/server/assistant/container";

export const maxDuration = 30;

export const POST = async (request: Request) => {
  try {
    return await getChatHandler()(request);
  } catch (error) {
    // A missing setting. Its name only goes to the log.
    console.error(error);
    return Response.json(
      { error: "The assistant isn't available right now." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
};
