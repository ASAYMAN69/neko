"use client";

import { create } from "zustand";
import type { Rotation } from "@neko/shared";

const NEXT_ROTATION: Record<Rotation, Rotation> = { 0: 1, 1: 2, 2: 3, 3: 0 };

interface UiState {
  buildMode: boolean;
  selectedFurnitureId: string | null;
  movingInstanceId: string | null;
  placementRotation: Rotation;
  setBuildMode: (enabled: boolean) => void;
  selectFurniture: (furnitureId: string | null) => void;
  startMovingItem: (instanceId: string, rotation: Rotation) => void;
  rotatePlacement: () => void;
  clearSelection: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  buildMode: false,
  selectedFurnitureId: null,
  movingInstanceId: null,
  placementRotation: 0,
  setBuildMode: (buildMode) =>
    set({
      buildMode,
      selectedFurnitureId: null,
      movingInstanceId: null,
      placementRotation: 0,
    }),
  selectFurniture: (selectedFurnitureId) =>
    set({
      selectedFurnitureId,
      movingInstanceId: null,
      placementRotation: 0,
    }),
  startMovingItem: (movingInstanceId, rotation) =>
    set({
      movingInstanceId,
      selectedFurnitureId: null,
      placementRotation: rotation,
    }),
  rotatePlacement: () =>
    set((state) => ({
      placementRotation: NEXT_ROTATION[state.placementRotation],
    })),
  clearSelection: () =>
    set({
      selectedFurnitureId: null,
      movingInstanceId: null,
      placementRotation: 0,
    }),
}));
