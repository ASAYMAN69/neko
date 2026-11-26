import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { LayoutValidationError, saveCafeLayout } from "@neko/db";
import { canPlaceFurniture } from "@neko/game-engine";
import {
  CafeLayoutSchema,
  FURNITURE_CATALOG,
  InventoryItemSchema,
  LOCATIONS,
  UpdateLayoutInputSchema,
  type PlacedFurniture,
} from "@neko/shared";
import { auth } from "@/lib/auth";

const LayoutResponseSchema = z.object({
  layout: CafeLayoutSchema,
  charmScore: z.number().int().min(0),
  inventory: z.array(InventoryItemSchema),
});

export async function PUT(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json body" }, { status: 400 });
  }

  const parsed = UpdateLayoutInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid layout input", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { locationId, items } = parsed.data;
  const location = LOCATIONS[locationId];
  const seenIds = new Set<string>();
  const placedSoFar: PlacedFurniture[] = [];

  for (const item of items) {
    if (seenIds.has(item.instanceId)) {
      return NextResponse.json(
        { error: `duplicate furniture instanceId: ${item.instanceId}` },
        { status: 400 },
      );
    }
    seenIds.add(item.instanceId);

    const valid = canPlaceFurniture(
      item,
      placedSoFar,
      location.gridWidth,
      location.gridHeight,
      FURNITURE_CATALOG,
    );
    if (!valid) {
      return NextResponse.json(
        { error: `invalid placement for ${item.furnitureId} at (${item.x}, ${item.y})` },
        { status: 400 },
      );
    }
    placedSoFar.push(item);
  }

  try {
    const saved = await saveCafeLayout(session.user.id, locationId, placedSoFar);
    const response = LayoutResponseSchema.parse(saved);
    return NextResponse.json(response);
  } catch (err) {
    if (err instanceof LayoutValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    throw err;
  }
}
