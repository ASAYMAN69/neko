"use client";

import { create } from "zustand";
import { advanceClock, createClockState, type ClockState } from "@neko/game-engine";
import type {
  BootstrapResponse,
  CafeLayout,
  CafeSave,
  InventoryItem,
  PlacedFurniture,
} from "@neko/shared";

interface GameState {
  save: CafeSave | null;
  layout: CafeLayout | null;
  inventory: InventoryItem[];
  savedLayoutSnapshot: PlacedFurniture[];
  savedInventorySnapshot: InventoryItem[];
  dirtyLayout: boolean;
  savingLayout: boolean;
  clock: ClockState;
  hydrateBootstrap: (data: BootstrapResponse) => void;
  setSpeed: (speed: 1 | 2 | 4) => void;
  togglePaused: () => void;
  tickClock: (deltaMs: number) => void;
  placeFromInventory: (item: PlacedFurniture) => void;
  movePlacedItem: (instanceId: string, nextItem: PlacedFurniture) => void;
  removePlacedItem: (instanceId: string) => void;
  setSavingLayout: (saving: boolean) => void;
  commitSavedLayout: (layout: CafeLayout, charmScore: number, inventory: InventoryItem[]) => void;
  discardLayoutChanges: () => void;
  resetGame: () => void;
}

function adjustInventory(
  items: InventoryItem[],
  itemId: string,
  delta: number,
): InventoryItem[] {
  const idx = items.findIndex((entry) => entry.itemId === itemId && entry.itemType === "furniture");
  if (idx === -1) {
    if (delta <= 0) return items;
    return [...items, { itemId, itemType: "furniture", quantity: delta }];
  }
  return items.map((entry, i) =>
    i === idx ? { ...entry, quantity: Math.max(0, entry.quantity + delta) } : entry,
  );
}

export const useGameStore = create<GameState>((set) => ({
  save: null,
  layout: null,
  inventory: [],
  savedLayoutSnapshot: [],
  savedInventorySnapshot: [],
  dirtyLayout: false,
  savingLayout: false,
  clock: createClockState({ dayNumber: 1, timeOfDay: 0.25 }),

  hydrateBootstrap: (data) =>
    set({
      save: data.save,
      layout: data.layout,
      inventory: data.inventory,
      savedLayoutSnapshot: data.layout.items.map((item) => ({ ...item })),
      savedInventorySnapshot: data.inventory.map((item) => ({ ...item })),
      dirtyLayout: false,
      savingLayout: false,
      clock: createClockState({
        dayNumber: data.save.dayNumber,
        timeOfDay: data.save.timeOfDay,
      }),
    }),

  setSpeed: (speedMultiplier) =>
    set((state) => ({
      clock: { ...state.clock, speedMultiplier, paused: false },
    })),

  togglePaused: () =>
    set((state) => ({
      clock: { ...state.clock, paused: !state.clock.paused },
    })),

  tickClock: (deltaMs) =>
    set((state) => {
      const nextClock = advanceClock(state.clock, deltaMs);
      if (nextClock === state.clock) return state;
      return { clock: nextClock };
    }),

  placeFromInventory: (item) =>
    set((state) => {
      if (!state.layout) return state;
      return {
        layout: {
          ...state.layout,
          items: [...state.layout.items, item],
        },
        inventory: adjustInventory(state.inventory, item.furnitureId, -1),
        dirtyLayout: true,
      };
    }),

  movePlacedItem: (instanceId, nextItem) =>
    set((state) => {
      if (!state.layout) return state;
      return {
        layout: {
          ...state.layout,
          items: state.layout.items.map((entry) =>
            entry.instanceId === instanceId ? nextItem : entry,
          ),
        },
        dirtyLayout: true,
      };
    }),

  removePlacedItem: (instanceId) =>
    set((state) => {
      if (!state.layout) return state;
      const target = state.layout.items.find((entry) => entry.instanceId === instanceId);
      if (!target) return state;
      return {
        layout: {
          ...state.layout,
          items: state.layout.items.filter((entry) => entry.instanceId !== instanceId),
        },
        inventory: adjustInventory(state.inventory, target.furnitureId, 1),
        dirtyLayout: true,
      };
    }),

  setSavingLayout: (savingLayout) => set({ savingLayout }),

  commitSavedLayout: (layout, charmScore, inventory) =>
    set((state) => ({
      layout,
      inventory,
      save: state.save ? { ...state.save, charmScore } : null,
      savedLayoutSnapshot: layout.items.map((item) => ({ ...item })),
      savedInventorySnapshot: inventory.map((item) => ({ ...item })),
      dirtyLayout: false,
      savingLayout: false,
    })),

  discardLayoutChanges: () =>
    set((state) => {
      if (!state.layout) return state;
      return {
        layout: {
          ...state.layout,
          items: state.savedLayoutSnapshot.map((item) => ({ ...item })),
        },
        inventory: state.savedInventorySnapshot.map((item) => ({ ...item })),
        dirtyLayout: false,
      };
    }),

  resetGame: () =>
    set({
      save: null,
      layout: null,
      inventory: [],
      savedLayoutSnapshot: [],
      savedInventorySnapshot: [],
      dirtyLayout: false,
      savingLayout: false,
      clock: createClockState({ dayNumber: 1, timeOfDay: 0.25 }),
    }),
}));
