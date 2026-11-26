import { z } from "zod";
import { CafeSaveSchema, InventoryItemSchema } from "./cafe";
import { CafeLayoutSchema } from "./iso";

export const BootstrapResponseSchema = z.object({
  save: CafeSaveSchema,
  layout: CafeLayoutSchema,
  inventory: z.array(InventoryItemSchema),
});
export type BootstrapResponse = z.infer<typeof BootstrapResponseSchema>;
