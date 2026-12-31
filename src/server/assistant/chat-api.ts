import * as z from "zod/v4";
import type { Answer } from "./agent";
import type { UsageLimit } from "./usage-limit";

interface ChatDependencies {
  answer: Answer;
  allowMessage: UsageLimit;
}

// Netlify may cut a streamed reply off at 30 seconds.
const TIME_LIMIT_MS = 25_000;

const chatRequest = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(500) }),
        z.object({ role: z.literal("assistant"), content: z.string().min(1).max(8000) }),
      ]),
    )
    .min(1)
    .max(12)
    .refine((messages) => messages.at(-1)?.role === "user"),
});

const noStore = { "Cache-Control": "no-store" };

const refuse = (status: number, error: string) =>
  Response.json({ error }, { status, headers: noStore });

const unavailable = () =>
  refuse(503, "The assistant is busy or unavailable. Please try again in a minute.");

// Netlify sets the first header itself, so a visitor can't fake it.
const addressOf = ({ headers }: Request) =>
  headers.get("x-nf-client-connection-ip") ??
  headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";

/** Streams the first piece and then the rest, as plain text. */
const toStream = (first: string, rest: AsyncGenerator<string>) => {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start: (controller) => controller.enqueue(encoder.encode(first)),
    pull: async (controller) => {
      try {
        const { done, value } = await rest.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (error) {
        console.error(error);
        controller.error(error);
      }
    },
    cancel: async () => void (await rest.return(undefined)),
  });
};

// POST /api/chat  { messages: [{ role, content }] }  gives the answer as text
export const createChatHandler =
  ({ answer, allowMessage }: ChatDependencies) =>
  async (request: Request): Promise<Response> => {
    const body = chatRequest.safeParse(await request.json().catch(() => null));
    if (!body.success)
      return refuse(400, "Please send a question of up to 500 characters.");

    try {
      if (!(await allowMessage(addressOf(request))))
        return refuse(429, "That's a lot of questions! Please try again later, or use the contact form.");

      const pieces = answer(
        body.data.messages,
        AbortSignal.any([request.signal, AbortSignal.timeout(TIME_LIMIT_MS)]),
      );
      // Waiting for the first piece lets a failure still be a proper error.
      const first = await pieces.next();
      if (first.done) return unavailable();
      return new Response(toStream(first.value, pieces), {
        headers: { ...noStore, "Content-Type": "text/plain; charset=utf-8" },
      });
    } catch (error) {
      console.error(error);
      return unavailable();
    }
  };
