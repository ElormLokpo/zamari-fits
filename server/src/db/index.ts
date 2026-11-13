import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../config/env";
import * as schema from "./schema";


const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

export function getDb() {
  globalForDb.pg ??= postgres(env.DATABASE_URL, {
    max: 10, 
    idle_timeout: 20,
    prepare: false, 
  });
  return drizzle(globalForDb.pg, { schema, casing: "snake_case" });
}

export type Db = ReturnType<typeof getDb>;
export { schema };
