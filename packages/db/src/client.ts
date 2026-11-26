import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

// reuse the pool across Next.js hot reloads in dev
const globalForPg = globalThis as unknown as {
  nekoPgPool?: Pool;
  nekoPgShutdownHooked?: boolean;
};

export const pool =
  globalForPg.nekoPgPool ??
  new Pool({
    connectionString,
    max: 10,
  });

if (!globalForPg.nekoPgPool) {
  pool.on("error", (err) => {
    console.error("pg pool idle client error:", err);
  });
}

if (process.env.NODE_ENV !== "production") {
  globalForPg.nekoPgPool = pool;
}

if (!globalForPg.nekoPgShutdownHooked) {
  globalForPg.nekoPgShutdownHooked = true;
  const shutdown = () => {
    void pool.end().catch(() => {});
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

export const db = drizzle(pool, { schema });
export type Database = typeof db;
