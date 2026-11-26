import { and, eq } from "drizzle-orm";
import { computeCharmScore } from "@neko/game-engine";
import {
  FURNITURE_CATALOG,
  LOCATIONS,
  STARTER_INVENTORY,
  STARTER_LAYOUT,
  type BootstrapResponse,
  type LocationId,
  type PlacedFurniture,
} from "@neko/shared";
import { db, type Database } from "../client";
import { cafeLayouts, cafeSaves, playerInventory } from "../schema/game";

type DbExecutor = Pick<Database, "select" | "insert" | "update">;

async function ensureCafeLayout(tx: DbExecutor, userId: string, locationId: LocationId) {
  const [existing] = await tx
    .select()
    .from(cafeLayouts)
    .where(and(eq(cafeLayouts.userId, userId), eq(cafeLayouts.locationId, locationId)));

  if (existing) {
    return existing;
  }

  const loc = LOCATIONS[locationId];
  const [inserted] = await tx
    .insert(cafeLayouts)
    .values({
      userId,
      locationId,
      gridWidth: loc.gridWidth,
      gridHeight: loc.gridHeight,
      floorTheme: "warm_oak",
      wallTheme: "sakura_cream",
      items: loc.starterLayout,
    })
    .onConflictDoNothing()
    .returning();

  if (inserted) {
    return inserted;
  }

  const [fallback] = await tx
    .select()
    .from(cafeLayouts)
    .where(and(eq(cafeLayouts.userId, userId), eq(cafeLayouts.locationId, locationId)));

  if (!fallback) {
    throw new Error("failed to load cafe layout");
  }
  return fallback;
}

export async function getOrCreateCafeBootstrap(
  userId: string,
  database: Database = db,
): Promise<BootstrapResponse> {
  return database.transaction(async (tx) => {
    let [save] = await tx.select().from(cafeSaves).where(eq(cafeSaves.userId, userId));

    if (!save) {
      const starterCharm = computeCharmScore(STARTER_LAYOUT, FURNITURE_CATALOG);
      const [inserted] = await tx
        .insert(cafeSaves)
        .values({
          userId,
          cafeName: "Café Neko",
          locationId: "sakura_alley",
          charmScore: starterCharm,
          dayNumber: 1,
          timeOfDay: 0.25,
        })
        .onConflictDoNothing({ target: cafeSaves.userId })
        .returning();

      save =
        inserted ??
        (await tx.select().from(cafeSaves).where(eq(cafeSaves.userId, userId)))[0];

      await ensureCafeLayout(tx, userId, "sakura_alley");

      if (STARTER_INVENTORY.length > 0) {
        await tx
          .insert(playerInventory)
          .values(
            STARTER_INVENTORY.map((item) => ({
              userId,
              itemId: item.itemId,
              itemType: item.itemType,
              quantity: item.quantity,
            })),
          )
          .onConflictDoNothing();
      }
    }

    if (!save) {
      throw new Error("failed to initialize cafe save");
    }

    const layout = await ensureCafeLayout(tx, userId, save.locationId);
    const inventoryRows = await tx
      .select()
      .from(playerInventory)
      .where(eq(playerInventory.userId, userId));

    return {
      save: {
        id: save.id,
        userId: save.userId,
        cafeName: save.cafeName,
        locationId: save.locationId,
        charmScore: save.charmScore,
        dayNumber: save.dayNumber,
        timeOfDay: save.timeOfDay,
        updatedAt: save.updatedAt.toISOString(),
      },
      layout: {
        locationId: layout.locationId,
        gridWidth: layout.gridWidth,
        gridHeight: layout.gridHeight,
        floorTheme: layout.floorTheme,
        wallTheme: layout.wallTheme,
        items: layout.items,
      },
      inventory: inventoryRows.map((row) => ({
        itemId: row.itemId,
        itemType: row.itemType,
        quantity: row.quantity,
      })),
    };
  });
}

export class LayoutValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LayoutValidationError";
  }
}

export async function saveCafeLayout(
  userId: string,
  locationId: LocationId,
  items: PlacedFurniture[],
  database: Database = db,
) {
  const loc = LOCATIONS[locationId];
  const charmScore = computeCharmScore(items, FURNITURE_CATALOG);

  return database.transaction(async (tx) => {
    const [save] = await tx.select().from(cafeSaves).where(eq(cafeSaves.userId, userId));
    if (!save) {
      throw new LayoutValidationError("cafe save not found");
    }

    const [currentLayout] = await tx
      .select()
      .from(cafeLayouts)
      .where(and(eq(cafeLayouts.userId, userId), eq(cafeLayouts.locationId, locationId)));

    const furnitureRows = await tx
      .select()
      .from(playerInventory)
      .where(and(eq(playerInventory.userId, userId), eq(playerInventory.itemType, "furniture")));

    // conservation invariant: owned = placed on this floor + unplaced in storage
    const ownedCounts = new Map<string, number>();
    for (const placed of currentLayout?.items ?? []) {
      ownedCounts.set(placed.furnitureId, (ownedCounts.get(placed.furnitureId) ?? 0) + 1);
    }
    for (const row of furnitureRows) {
      ownedCounts.set(row.itemId, (ownedCounts.get(row.itemId) ?? 0) + row.quantity);
    }

    const nextPlacedCounts = new Map<string, number>();
    for (const item of items) {
      nextPlacedCounts.set(item.furnitureId, (nextPlacedCounts.get(item.furnitureId) ?? 0) + 1);
    }

    for (const [furnitureId, needed] of nextPlacedCounts) {
      const owned = ownedCounts.get(furnitureId) ?? 0;
      if (needed > owned) {
        throw new LayoutValidationError(`not enough ${furnitureId} in inventory`);
      }
    }

    for (const [furnitureId, owned] of ownedCounts) {
      const nextStorageQty = owned - (nextPlacedCounts.get(furnitureId) ?? 0);
      await tx
        .insert(playerInventory)
        .values({
          userId,
          itemId: furnitureId,
          itemType: "furniture",
          quantity: nextStorageQty,
        })
        .onConflictDoUpdate({
          target: [playerInventory.userId, playerInventory.itemId, playerInventory.itemType],
          set: {
            quantity: nextStorageQty,
            updatedAt: new Date(),
          },
        });
    }

    const [layout] = await tx
      .insert(cafeLayouts)
      .values({
        userId,
        locationId,
        gridWidth: loc.gridWidth,
        gridHeight: loc.gridHeight,
        floorTheme: "warm_oak",
        wallTheme: "sakura_cream",
        items,
      })
      .onConflictDoUpdate({
        target: [cafeLayouts.userId, cafeLayouts.locationId],
        set: {
          items,
          updatedAt: new Date(),
        },
      })
      .returning();

    await tx
      .update(cafeSaves)
      .set({
        charmScore,
        updatedAt: new Date(),
      })
      .where(eq(cafeSaves.userId, userId));

    if (!layout) {
      throw new Error("failed to save cafe layout");
    }

    const updatedInventory = await tx
      .select()
      .from(playerInventory)
      .where(eq(playerInventory.userId, userId));

    return {
      layout: {
        locationId: layout.locationId,
        gridWidth: layout.gridWidth,
        gridHeight: layout.gridHeight,
        floorTheme: layout.floorTheme,
        wallTheme: layout.wallTheme,
        items: layout.items,
      },
      charmScore,
      inventory: updatedInventory.map((row) => ({
        itemId: row.itemId,
        itemType: row.itemType,
        quantity: row.quantity,
      })),
    };
  });
}
