import type { FurnitureDef, GridCoord, PlacedFurniture, Rotation } from "@neko/shared";

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface RawTile {
  x: number;
  y: number;
}

export interface IsoConfig {
  tileWidth: number;
  tileHeight: number;
  originX: number;
  originY: number;
}

export const DEFAULT_ISO_CONFIG: IsoConfig = {
  tileWidth: 64,
  tileHeight: 32,
  originX: 0,
  originY: 0,
};

// 2:1 isometric diamond projection; inverse maps screen deltas back to unbounded tile coords
export function gridToScreen(coord: GridCoord, cfg: IsoConfig = DEFAULT_ISO_CONFIG): ScreenPoint {
  const halfW = cfg.tileWidth / 2;
  const halfH = cfg.tileHeight / 2;
  return {
    x: cfg.originX + (coord.x - coord.y) * halfW,
    y: cfg.originY + (coord.x + coord.y) * halfH,
  };
}

export function screenToRawTile(point: ScreenPoint, cfg: IsoConfig = DEFAULT_ISO_CONFIG): RawTile {
  const halfW = cfg.tileWidth / 2;
  const halfH = cfg.tileHeight / 2;
  const dx = point.x - cfg.originX;
  const dy = point.y - cfg.originY;

  return {
    x: Math.floor((dx / halfW + dy / halfH) / 2),
    y: Math.floor((dy / halfH - dx / halfW) / 2),
  };
}

export function screenToGrid(
  point: ScreenPoint,
  gridWidth: number,
  gridHeight: number,
  cfg: IsoConfig = DEFAULT_ISO_CONFIG,
): GridCoord | null {
  const raw = screenToRawTile(point, cfg);
  if (raw.x < 0 || raw.y < 0 || raw.x >= gridWidth || raw.y >= gridHeight) {
    return null;
  }
  return raw;
}

export function getRotatedFootprint(
  width: number,
  height: number,
  rotation: Rotation,
): { width: number; height: number } {
  if (rotation === 1 || rotation === 3) {
    return { width: height, height: width };
  }
  return { width, height };
}

export function getOccupiedTiles(
  item: PlacedFurniture,
  catalog: Record<string, FurnitureDef>,
): GridCoord[] {
  const def = catalog[item.furnitureId];
  const footprint = def
    ? getRotatedFootprint(def.width, def.height, item.rotation)
    : { width: 1, height: 1 };

  const tiles: GridCoord[] = [];
  for (let dx = 0; dx < footprint.width; dx++) {
    for (let dy = 0; dy < footprint.height; dy++) {
      tiles.push({ x: item.x + dx, y: item.y + dy });
    }
  }
  return tiles;
}

export function canPlaceFurniture(
  candidate: PlacedFurniture,
  placed: PlacedFurniture[],
  gridWidth: number,
  gridHeight: number,
  catalog: Record<string, FurnitureDef>,
  ignoreInstanceId?: string,
): boolean {
  if (!catalog[candidate.furnitureId]) {
    return false;
  }

  const candidateTiles = getOccupiedTiles(candidate, catalog);
  for (const tile of candidateTiles) {
    if (tile.x < 0 || tile.y < 0 || tile.x >= gridWidth || tile.y >= gridHeight) {
      return false;
    }
  }

  const occupied = new Set<string>();
  for (const existing of placed) {
    if (existing.instanceId === ignoreInstanceId) {
      continue;
    }
    for (const tile of getOccupiedTiles(existing, catalog)) {
      occupied.add(`${tile.x},${tile.y}`);
    }
  }

  return candidateTiles.every((tile) => !occupied.has(`${tile.x},${tile.y}`));
}

export function computeCharmScore(
  placed: PlacedFurniture[],
  catalog: Record<string, FurnitureDef>,
): number {
  return placed.reduce((sum, item) => sum + (catalog[item.furnitureId]?.charm ?? 0), 0);
}
