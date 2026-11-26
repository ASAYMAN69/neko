import { describe, expect, it } from "vitest";
import { FURNITURE_CATALOG, STARTER_LAYOUT, type PlacedFurniture } from "@neko/shared";
import {
  canPlaceFurniture,
  computeCharmScore,
  getOccupiedTiles,
  getRotatedFootprint,
  gridToScreen,
  screenToGrid,
  screenToRawTile,
} from "../iso";

describe("iso", () => {
  it("projects and bounds-checks grid coordinates", () => {
    const origin = { x: 4, y: 2 };
    const screen = gridToScreen(origin);
    expect(screenToGrid(screen, 10, 10)).toEqual(origin);

    expect(screenToRawTile({ x: -64, y: -32 }).x).toBeLessThan(0);
    expect(screenToRawTile({ x: 64, y: -32 }).y).toBeLessThan(0);
    expect(screenToGrid({ x: -64, y: -32 }, 10, 10)).toBeNull();
    expect(screenToGrid(gridToScreen({ x: 10, y: 0 }), 10, 10)).toBeNull();
    expect(screenToGrid(gridToScreen({ x: 0, y: 10 }), 10, 10)).toBeNull();
  });

  it("rotates multi-tile footprints on odd quarter-turns", () => {
    expect(getRotatedFootprint(2, 1, 0)).toEqual({ width: 2, height: 1 });
    expect(getRotatedFootprint(2, 1, 1)).toEqual({ width: 1, height: 2 });
    expect(getRotatedFootprint(2, 1, 2)).toEqual({ width: 2, height: 1 });
    expect(getRotatedFootprint(2, 1, 3)).toEqual({ width: 1, height: 2 });
  });

  it("detects 2x2 overlaps, rotated 2x1 overlaps, out-of-bounds edges, and self-moves", () => {
    const existingTable: PlacedFurniture = {
      instanceId: "t1",
      furnitureId: "wooden-table", // 2x2
      x: 0,
      y: 0,
      rotation: 0,
    };
    const overlapTable: PlacedFurniture = {
      instanceId: "t2",
      furnitureId: "wooden-table",
      x: 1,
      y: 1,
      rotation: 0,
    };
    expect(canPlaceFurniture(overlapTable, [existingTable], 10, 10, FURNITURE_CATALOG)).toBe(false);

    // self-move overlapping old footprint should be allowed when ignoreInstanceId matches
    expect(
      canPlaceFurniture(
        { ...existingTable, x: 1, y: 1 },
        [existingTable],
        10,
        10,
        FURNITURE_CATALOG,
        "t1",
      ),
    ).toBe(true);

    // rotated 2x1 becomes 1x2: at (4, 3) occupies (4, 3) and (4, 4)
    const rotatedCounter: PlacedFurniture = {
      instanceId: "c1",
      furnitureId: "counter-bar",
      x: 4,
      y: 3,
      rotation: 1,
    };
    expect(getOccupiedTiles(rotatedCounter, FURNITURE_CATALOG)).toEqual([
      { x: 4, y: 3 },
      { x: 4, y: 4 },
    ]);
    const chairInSecondTile: PlacedFurniture = {
      instanceId: "ch1",
      furnitureId: "cozy-chair",
      x: 4,
      y: 4,
      rotation: 0,
    };
    expect(canPlaceFurniture(chairInSecondTile, [rotatedCounter], 10, 10, FURNITURE_CATALOG)).toBe(
      false,
    );

    // out-of-bounds multi-tile edge placement
    const edgeTable: PlacedFurniture = {
      instanceId: "edge",
      furnitureId: "wooden-table",
      x: 9,
      y: 9,
      rotation: 0,
    };
    expect(canPlaceFurniture(edgeTable, [], 10, 10, FURNITURE_CATALOG)).toBe(false);
  });

  it("validates starter layout has zero collisions and computes charm score", () => {
    for (const item of STARTER_LAYOUT) {
      expect(
        canPlaceFurniture(item, STARTER_LAYOUT, 10, 10, FURNITURE_CATALOG, item.instanceId),
      ).toBe(true);
    }

    expect(computeCharmScore(STARTER_LAYOUT, FURNITURE_CATALOG)).toBe(145);
  });
});
