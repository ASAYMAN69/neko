import {
  doublePrecision,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import {
  INVENTORY_ITEM_TYPES,
  LOCATION_IDS,
  type PlacedFurniture,
} from "@neko/shared";
import { user } from "./auth";

export const locationIdEnum = pgEnum("location_id", LOCATION_IDS);
export const inventoryItemTypeEnum = pgEnum("inventory_item_type", INVENTORY_ITEM_TYPES);

export const cafeSaves = pgTable("cafe_saves", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  cafeName: text("cafe_name").notNull().default("Café Neko"),
  locationId: locationIdEnum("location_id").notNull().default("sakura_alley"),
  charmScore: integer("charm_score").notNull().default(0),
  dayNumber: integer("day_number").notNull().default(1),
  timeOfDay: doublePrecision("time_of_day").notNull().default(0.25),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const cafeLayouts = pgTable(
  "cafe_layouts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    locationId: locationIdEnum("location_id").notNull().default("sakura_alley"),
    gridWidth: integer("grid_width").notNull().default(10),
    gridHeight: integer("grid_height").notNull().default(10),
    floorTheme: text("floor_theme").notNull().default("warm_oak"),
    wallTheme: text("wall_theme").notNull().default("sakura_cream"),
    items: jsonb("items").$type<PlacedFurniture[]>().notNull().default([]),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("cafe_layouts_user_location_idx").on(table.userId, table.locationId),
  ],
);

export const playerInventory = pgTable(
  "player_inventory",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    itemId: text("item_id").notNull(),
    itemType: inventoryItemTypeEnum("item_type").notNull(),
    quantity: integer("quantity").notNull().default(0),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("player_inventory_user_item_idx").on(
      table.userId,
      table.itemId,
      table.itemType,
    ),
  ],
);
