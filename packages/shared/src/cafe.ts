import { z } from "zod";

export const LOCATION_IDS = ["sakura_alley"] as const;
export const LocationIdSchema = z.enum(LOCATION_IDS);
export type LocationId = z.infer<typeof LocationIdSchema>;

export const INVENTORY_ITEM_TYPES = ["furniture"] as const;
export const InventoryItemTypeSchema = z.enum(INVENTORY_ITEM_TYPES);
export type InventoryItemType = z.infer<typeof InventoryItemTypeSchema>;

export const FURNITURE_CATEGORIES = ["seating", "counter", "decor", "lighting"] as const;
export const FurnitureCategorySchema = z.enum(FURNITURE_CATEGORIES);
export type FurnitureCategory = z.infer<typeof FurnitureCategorySchema>;

export const CafeSaveSchema = z.object({
  id: z.string(),
  userId: z.string(),
  cafeName: z.string().min(2).max(40),
  locationId: LocationIdSchema,
  charmScore: z.number().int().min(0),
  dayNumber: z.number().int().min(1),
  timeOfDay: z.number().min(0).max(1),
  updatedAt: z.string().datetime().or(z.date()),
});
export type CafeSave = z.infer<typeof CafeSaveSchema>;

export const InventoryItemSchema = z.object({
  itemId: z.string(),
  itemType: InventoryItemTypeSchema,
  quantity: z.number().int().min(0),
});
export type InventoryItem = z.infer<typeof InventoryItemSchema>;
