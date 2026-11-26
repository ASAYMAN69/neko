import type { FurnitureCategory, InventoryItem, LocationId } from "./cafe";
import type { PlacedFurniture } from "./iso";

export const FURNITURE_ASSET_IDS = [
  "bookshelf",
  "cash-register",
  "cat-bed",
  "cat-tree",
  "coffee-grinder",
  "counter-bar",
  "cozy-chair",
  "cozy-rug",
  "espresso-machine",
  "hanging-lantern",
  "hanging-lights",
  "menu-chalkboard",
  "music-speaker",
  "pastry-display",
  "potted-plant",
  "sakura-bonsai",
  "wall-clock",
  "wooden-table",
] as const;

export type FurnitureAssetIdKey = (typeof FURNITURE_ASSET_IDS)[number];

export interface FurnitureDef {
  id: string;
  name: string;
  category: FurnitureCategory;
  width: number;
  height: number;
  charm: number;
  assetId: FurnitureAssetIdKey;
}

export const FURNITURE_CATALOG: Record<string, FurnitureDef> = {
  "wooden-table": {
    id: "wooden-table",
    name: "Warm Oak Table",
    category: "seating",
    width: 2,
    height: 2,
    charm: 12,
    assetId: "wooden-table",
  },
  "cozy-chair": {
    id: "cozy-chair",
    name: "Cushion Chair",
    category: "seating",
    width: 1,
    height: 1,
    charm: 6,
    assetId: "cozy-chair",
  },
  "counter-bar": {
    id: "counter-bar",
    name: "Espresso Counter",
    category: "counter",
    width: 2,
    height: 1,
    charm: 16,
    assetId: "counter-bar",
  },
  "espresso-machine": {
    id: "espresso-machine",
    name: "Espresso Machine",
    category: "counter",
    width: 1,
    height: 1,
    charm: 20,
    assetId: "espresso-machine",
  },
  "pastry-display": {
    id: "pastry-display",
    name: "Pastry Case",
    category: "counter",
    width: 2,
    height: 1,
    charm: 15,
    assetId: "pastry-display",
  },
  "cash-register": {
    id: "cash-register",
    name: "Brass Register",
    category: "counter",
    width: 1,
    height: 1,
    charm: 10,
    assetId: "cash-register",
  },
  "coffee-grinder": {
    id: "coffee-grinder",
    name: "Burr Grinder",
    category: "counter",
    width: 1,
    height: 1,
    charm: 9,
    assetId: "coffee-grinder",
  },
  "cat-tree": {
    id: "cat-tree",
    name: "Neko Tower",
    category: "decor",
    width: 1,
    height: 1,
    charm: 18,
    assetId: "cat-tree",
  },
  "cat-bed": {
    id: "cat-bed",
    name: "Plush Cat Cushion",
    category: "decor",
    width: 1,
    height: 1,
    charm: 10,
    assetId: "cat-bed",
  },
  "sakura-bonsai": {
    id: "sakura-bonsai",
    name: "Sakura Bonsai",
    category: "decor",
    width: 1,
    height: 1,
    charm: 18,
    assetId: "sakura-bonsai",
  },
  "potted-plant": {
    id: "potted-plant",
    name: "Window Monstera",
    category: "decor",
    width: 1,
    height: 1,
    charm: 8,
    assetId: "potted-plant",
  },
  "cozy-rug": {
    id: "cozy-rug",
    name: "Woven Cream Rug",
    category: "decor",
    width: 2,
    height: 2,
    charm: 14,
    assetId: "cozy-rug",
  },
  bookshelf: {
    id: "bookshelf",
    name: "Manga Bookshelf",
    category: "decor",
    width: 2,
    height: 1,
    charm: 14,
    assetId: "bookshelf",
  },
  "hanging-lantern": {
    id: "hanging-lantern",
    name: "Paper Lantern",
    category: "lighting",
    width: 1,
    height: 1,
    charm: 12,
    assetId: "hanging-lantern",
  },
  "hanging-lights": {
    id: "hanging-lights",
    name: "Fairy String Lights",
    category: "lighting",
    width: 2,
    height: 1,
    charm: 16,
    assetId: "hanging-lights",
  },
  "menu-chalkboard": {
    id: "menu-chalkboard",
    name: "Menu Chalkboard",
    category: "decor",
    width: 1,
    height: 1,
    charm: 9,
    assetId: "menu-chalkboard",
  },
  "music-speaker": {
    id: "music-speaker",
    name: "Lo-Fi Speaker",
    category: "decor",
    width: 1,
    height: 1,
    charm: 11,
    assetId: "music-speaker",
  },
  "wall-clock": {
    id: "wall-clock",
    name: "Bakery Wall Clock",
    category: "decor",
    width: 1,
    height: 1,
    charm: 8,
    assetId: "wall-clock",
  },
};

export const STARTER_LAYOUT: PlacedFurniture[] = [
  { instanceId: "starter-bonsai", furnitureId: "sakura-bonsai", x: 0, y: 0, rotation: 0 },
  { instanceId: "starter-counter", furnitureId: "counter-bar", x: 1, y: 1, rotation: 0 },
  { instanceId: "starter-espresso", furnitureId: "espresso-machine", x: 3, y: 1, rotation: 0 },
  { instanceId: "starter-pastry", furnitureId: "pastry-display", x: 4, y: 1, rotation: 0 },
  { instanceId: "starter-register", furnitureId: "cash-register", x: 6, y: 1, rotation: 0 },
  { instanceId: "starter-cat-tree", furnitureId: "cat-tree", x: 8, y: 2, rotation: 0 },
  { instanceId: "starter-table-1", furnitureId: "wooden-table", x: 2, y: 4, rotation: 0 },
  { instanceId: "starter-chair-1", furnitureId: "cozy-chair", x: 1, y: 4, rotation: 0 },
  { instanceId: "starter-chair-2", furnitureId: "cozy-chair", x: 4, y: 5, rotation: 2 },
  { instanceId: "starter-rug", furnitureId: "cozy-rug", x: 6, y: 6, rotation: 0 },
  { instanceId: "starter-cat-bed", furnitureId: "cat-bed", x: 8, y: 7, rotation: 0 },
];

export const STARTER_INVENTORY: InventoryItem[] = [
  { itemId: "cozy-chair", itemType: "furniture", quantity: 2 },
  { itemId: "potted-plant", itemType: "furniture", quantity: 2 },
  { itemId: "hanging-lantern", itemType: "furniture", quantity: 2 },
  { itemId: "wooden-table", itemType: "furniture", quantity: 1 },
  { itemId: "coffee-grinder", itemType: "furniture", quantity: 1 },
  { itemId: "menu-chalkboard", itemType: "furniture", quantity: 1 },
  { itemId: "music-speaker", itemType: "furniture", quantity: 1 },
  { itemId: "cat-bed", itemType: "furniture", quantity: 1 },
];

export interface LocationDef {
  id: LocationId;
  name: string;
  gridWidth: number;
  gridHeight: number;
  unlockLevel: number;
  floorColor: string;
  wallColor: string;
  starterLayout: PlacedFurniture[];
}

export const LOCATIONS: Record<LocationId, LocationDef> = {
  sakura_alley: {
    id: "sakura_alley",
    name: "Sakura Alley",
    gridWidth: 10,
    gridHeight: 10,
    unlockLevel: 1,
    floorColor: "#EED7BE",
    wallColor: "#FFF2E6",
    starterLayout: STARTER_LAYOUT,
  },
};
