import { neon } from "@neondatabase/serverless";
import type { RunQuery } from "./types";

/** Each query is one HTTPS request, so there are no connections to keep open. */
export const connectToNeon = (connectionString: string): RunQuery => {
  const sql = neon(connectionString);
  return (text, params) => sql.query(text, params);
};
