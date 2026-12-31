import { createHmac } from "node:crypto";
import type { RunQuery } from "../blog/types";

interface UsageLimitOptions {
  query: RunQuery;
  /** Mixed into visitors' addresses, so the stored values can't be traced back. */
  secret: string;
  perVisitorHourly?: number;
  everyoneDaily?: number;
}

/** Counts messages, so nobody can run up the AI bill. */
export const createUsageLimit = ({
  query,
  secret,
  perVisitorHourly = 30,
  everyoneDaily = 500,
}: UsageLimitOptions) => {
  const count = async (who: string, unit: "hour" | "day") => {
    const [row] = await query(
      `INSERT INTO chat_usage (who, period, messages)
       VALUES ($1, date_trunc($2::text, now()), 1)
       ON CONFLICT (who, period) DO UPDATE SET messages = chat_usage.messages + 1
       RETURNING messages`,
      [who, unit],
    );
    return Number(row?.messages);
  };

  /** Counts one message, and says whether it may be answered. */
  return async (address: string): Promise<boolean> => {
    const visitor = createHmac("sha256", secret).update(address).digest("hex");
    // Visitors over their own limit don't use up everyone's.
    if ((await count(visitor, "hour")) > perVisitorHourly) return false;
    const today = await count("everyone", "day");
    if (today === 1)
      await query("DELETE FROM chat_usage WHERE period < now() - interval '2 days'");
    return today <= everyoneDaily;
  };
};

export type UsageLimit = ReturnType<typeof createUsageLimit>;
