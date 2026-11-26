import fs from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "../client";
import { loadDbEnv } from "../env";
import {
  LayoutValidationError,
  getOrCreateCafeBootstrap,
  saveCafeLayout,
} from "../queries/cafe";
import * as schema from "../schema";

loadDbEnv();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required for integration tests");
}

const schemaName = `neko_test_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
let adminPool: Pool;
let testPool: Pool;
let testDb: Database;

beforeAll(async () => {
  adminPool = new Pool({ connectionString });
  await adminPool.query(`CREATE SCHEMA "${schemaName}"`);

  testPool = new Pool({
    connectionString,
    options: `-c search_path=${schemaName}`,
  });
  testDb = drizzle(testPool, { schema });

  // drizzle-kit qualifies enums and FKs with "public".; scope them to our disposable schema
  const migrationsFolder = path.resolve(import.meta.dirname, "../../drizzle");
  const sqlFiles = fs
    .readdirSync(migrationsFolder)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of sqlFiles) {
    const rawSql = fs.readFileSync(path.join(migrationsFolder, file), "utf8");
    const scopedSql = rawSql.replaceAll('"public".', `"${schemaName}".`);
    for (const stmt of scopedSql.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) {
        await testPool.query(trimmed);
      }
    }
  }
});

afterAll(async () => {
  await testPool?.end();
  if (adminPool) {
    await adminPool.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
    await adminPool.end();
  }
});

describe("cafe persistence integration", () => {
  it("bootstraps starter state, rejects unowned items, and reconciles storage on save", async () => {
    const userId = `user_${crypto.randomUUID()}`;
    await testDb.insert(schema.user).values({
      id: userId,
      name: "mochi_owner",
      email: `${userId}@example.com`,
      username: `mochi_${userId.slice(-8)}`,
    });

    const initial = await getOrCreateCafeBootstrap(userId, testDb);
    expect(initial.save.charmScore).toBe(145);
    expect(initial.layout.items).toHaveLength(11);
    const initialPlants = initial.inventory.find((item) => item.itemId === "potted-plant");
    expect(initialPlants?.quantity).toBe(2);

    await expect(
      saveCafeLayout(
        userId,
        "sakura_alley",
        [
          ...initial.layout.items,
          {
            instanceId: "unowned-bookshelf",
            furnitureId: "bookshelf",
            x: 0,
            y: 8,
            rotation: 0,
          },
        ],
        testDb,
      ),
    ).rejects.toThrow(LayoutValidationError);

    const saved = await saveCafeLayout(
      userId,
      "sakura_alley",
      [
        ...initial.layout.items,
        {
          instanceId: "placed-plant-1",
          furnitureId: "potted-plant",
          x: 0,
          y: 8,
          rotation: 0,
        },
      ],
      testDb,
    );
    expect(saved.charmScore).toBe(153);

    const reloaded = await getOrCreateCafeBootstrap(userId, testDb);
    expect(reloaded.save.charmScore).toBe(153);
    expect(reloaded.layout.items).toHaveLength(12);
    const remainingPlants = reloaded.inventory.find((item) => item.itemId === "potted-plant");
    expect(remainingPlants?.quantity).toBe(1);
  });
});
