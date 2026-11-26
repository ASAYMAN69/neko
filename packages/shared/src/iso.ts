import { z } from "zod";
import { LocationIdSchema } from "./cafe";

export const ROTATIONS = [0, 1, 2, 3] as const;
export const RotationSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type Rotation = z.infer<typeof RotationSchema>;

export const GridCoordSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
});
export type GridCoord = z.infer<typeof GridCoordSchema>;

export const PlacedFurnitureSchema = z.object({
  instanceId: z.string().min(1),
  furnitureId: z.string().min(1),
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  rotation: RotationSchema,
});
export type PlacedFurniture = z.infer<typeof PlacedFurnitureSchema>;

export const UpdateLayoutInputSchema = z.object({
  locationId: LocationIdSchema,
  items: z.array(PlacedFurnitureSchema),
});
export type UpdateLayoutInput = z.infer<typeof UpdateLayoutInputSchema>;

export const CafeLayoutSchema = z.object({
  locationId: LocationIdSchema,
  gridWidth: z.number().int().min(6).max(24),
  gridHeight: z.number().int().min(6).max(24),
  floorTheme: z.string(),
  wallTheme: z.string(),
  items: z.array(PlacedFurnitureSchema),
});
export type CafeLayout = z.infer<typeof CafeLayoutSchema>;
