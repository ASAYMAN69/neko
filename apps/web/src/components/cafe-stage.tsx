"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  Check,
  Package,
  RotateCw,
  Save,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import {
  catAsset,
  dayPhaseTints,
  furnitureAsset,
  uiAsset,
} from "@neko/assets";
import {
  canPlaceFurniture,
  getDayPhase,
  getOccupiedTiles,
  getRotatedFootprint,
  gridToScreen,
  screenToGrid,
  type IsoConfig,
} from "@neko/game-engine";
import {
  FURNITURE_CATEGORIES,
  FURNITURE_CATALOG,
  LOCATIONS,
  type FurnitureCategory,
  type GridCoord,
  type PlacedFurniture,
  type Rotation,
} from "@neko/shared";
import { MangaBubble, MASCOT_LINES } from "@/components/manga-bubble";
import { playSfx } from "@/lib/audio";
import { useGameStore } from "@/store/game-store";
import { useUiStore } from "@/store/ui-store";

const STAGE_W = 1040;
const STAGE_H = 620;

const ISO_CFG: IsoConfig = {
  tileWidth: 78,
  tileHeight: 39,
  originX: STAGE_W / 2,
  originY: 168,
};

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

const ROTATION_STYLES: Record<Rotation, { transform: string; backTone: boolean }> = {
  0: { transform: "scaleX(1)", backTone: false },
  1: { transform: "scaleX(-1)", backTone: false },
  2: { transform: "scaleX(-1) scaleY(0.95)", backTone: true },
  3: { transform: "scaleX(1) scaleY(0.95)", backTone: true },
};

function tilePolygonPoints(x: number, y: number, w = 1, h = 1): string {
  const top = gridToScreen({ x, y }, ISO_CFG);
  const right = gridToScreen({ x: x + w, y }, ISO_CFG);
  const bottom = gridToScreen({ x: x + w, y: y + h }, ISO_CFG);
  const left = gridToScreen({ x, y: y + h }, ISO_CFG);
  return `${top.x},${top.y} ${right.x},${right.y} ${bottom.x},${bottom.y} ${left.x},${left.y}`;
}

export function CafeStage() {
  const save = useGameStore((s) => s.save);
  const layout = useGameStore((s) => s.layout);
  const inventory = useGameStore((s) => s.inventory);
  const clock = useGameStore((s) => s.clock);
  const dirtyLayout = useGameStore((s) => s.dirtyLayout);
  const savingLayout = useGameStore((s) => s.savingLayout);
  const placeFromInventory = useGameStore((s) => s.placeFromInventory);
  const movePlacedItem = useGameStore((s) => s.movePlacedItem);
  const removePlacedItem = useGameStore((s) => s.removePlacedItem);
  const setSavingLayout = useGameStore((s) => s.setSavingLayout);
  const commitSavedLayout = useGameStore((s) => s.commitSavedLayout);
  const discardLayoutChanges = useGameStore((s) => s.discardLayoutChanges);

  const buildMode = useUiStore((s) => s.buildMode);
  const selectedFurnitureId = useUiStore((s) => s.selectedFurnitureId);
  const movingInstanceId = useUiStore((s) => s.movingInstanceId);
  const placementRotation = useUiStore((s) => s.placementRotation);
  const selectFurniture = useUiStore((s) => s.selectFurniture);
  const startMovingItem = useUiStore((s) => s.startMovingItem);
  const rotatePlacement = useUiStore((s) => s.rotatePlacement);
  const clearSelection = useUiStore((s) => s.clearSelection);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [hoveredTile, setHoveredTile] = useState<GridCoord | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"all" | FurnitureCategory>("all");
  const [mascotLineIdx, setMascotLineIdx] = useState(0);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [saveFeedback, setSaveFeedback] = useState<"saved" | "error" | null>(null);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);

  const phase = getDayPhase(clock.timeOfDay);
  const phaseTint = dayPhaseTints[phase];

  useEffect(() => {
    if (!buildMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        playSfx("ui-click");
        rotatePlacement();
      } else if (e.key === "Escape") {
        clearSelection();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [buildMode, clearSelection, rotatePlacement]);

  const movingItem = useMemo(() => {
    if (!layout || !movingInstanceId) return null;
    return layout.items.find((item) => item.instanceId === movingInstanceId) ?? null;
  }, [layout, movingInstanceId]);

  const activeFurnitureId = selectedFurnitureId ?? movingItem?.furnitureId ?? null;

  const ghostCandidate: PlacedFurniture | null = useMemo(() => {
    if (!buildMode || !activeFurnitureId || !hoveredTile) return null;
    return {
      instanceId: movingInstanceId ?? "preview-ghost",
      furnitureId: activeFurnitureId,
      x: hoveredTile.x,
      y: hoveredTile.y,
      rotation: placementRotation,
    };
  }, [activeFurnitureId, buildMode, hoveredTile, movingInstanceId, placementRotation]);

  const ghostValid = useMemo(() => {
    if (!ghostCandidate || !layout) return false;
    return canPlaceFurniture(
      ghostCandidate,
      layout.items,
      layout.gridWidth,
      layout.gridHeight,
      FURNITURE_CATALOG,
      movingInstanceId ?? undefined,
    );
  }, [ghostCandidate, layout, movingInstanceId]);

  const ghostTiles = useMemo(() => {
    if (!ghostCandidate) return [];
    return getOccupiedTiles(ghostCandidate, FURNITURE_CATALOG);
  }, [ghostCandidate]);

  const sortedItems = useMemo(() => {
    if (!layout) return [];
    return [...layout.items].sort((a, b) => {
      const defA = FURNITURE_CATALOG[a.furnitureId];
      const defB = FURNITURE_CATALOG[b.furnitureId];
      const rugA = a.furnitureId === "cozy-rug" ? 0 : 1;
      const rugB = b.furnitureId === "cozy-rug" ? 0 : 1;
      if (rugA !== rugB) return rugA - rugB;

      const footA = defA ? getRotatedFootprint(defA.width, defA.height, a.rotation) : { width: 1, height: 1 };
      const footB = defB ? getRotatedFootprint(defB.width, defB.height, b.rotation) : { width: 1, height: 1 };
      const depthA = a.x + footA.width / 2 + (a.y + footA.height / 2);
      const depthB = b.x + footB.width / 2 + (b.y + footB.height / 2);
      return depthA - depthB;
    });
  }, [layout]);

  const storageFurniture = useMemo(() => {
    return inventory.filter((item) => {
      if (item.itemType !== "furniture" || item.quantity <= 0) return false;
      const def = FURNITURE_CATALOG[item.itemId];
      if (!def) return false;
      if (categoryFilter === "all") return true;
      return def.category === categoryFilter;
    });
  }, [categoryFilter, inventory]);

  const resolveTileFromEvent = useCallback(
    (e: MouseEvent<HTMLDivElement>): GridCoord | null => {
      if (!stageRef.current || !layout) return null;
      const rect = stageRef.current.getBoundingClientRect();
      const point = {
        x: ((e.clientX - rect.left) / rect.width) * STAGE_W,
        y: ((e.clientY - rect.top) / rect.height) * STAGE_H,
      };
      return screenToGrid(point, layout.gridWidth, layout.gridHeight, ISO_CFG);
    },
    [layout],
  );

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!buildMode) {
      if (hoveredTile) setHoveredTile(null);
      return;
    }
    setHoveredTile(resolveTileFromEvent(e));
  };

  const handleFloorClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!buildMode || !layout || !activeFurnitureId) return;
    const tile = resolveTileFromEvent(e);
    if (!tile) return;

    if (!movingInstanceId) {
      const currentQty =
        useGameStore
          .getState()
          .inventory.find((entry) => entry.itemId === activeFurnitureId && entry.itemType === "furniture")
          ?.quantity ?? 0;
      if (currentQty <= 0) {
        clearSelection();
        return;
      }
    }

    const candidate: PlacedFurniture = {
      instanceId:
        movingInstanceId ??
        `${activeFurnitureId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      furnitureId: activeFurnitureId,
      x: tile.x,
      y: tile.y,
      rotation: placementRotation,
    };

    const valid = canPlaceFurniture(
      candidate,
      layout.items,
      layout.gridWidth,
      layout.gridHeight,
      FURNITURE_CATALOG,
      movingInstanceId ?? undefined,
    );
    if (!valid) {
      playSfx("ui-click");
      return;
    }

    playSfx("ui-pop");
    setSaveFeedback(null);
    if (movingInstanceId) {
      movePlacedItem(movingInstanceId, candidate);
      clearSelection();
    } else {
      placeFromInventory(candidate);
      const remaining =
        useGameStore
          .getState()
          .inventory.find((entry) => entry.itemId === activeFurnitureId && entry.itemType === "furniture")
          ?.quantity ?? 0;
      if (remaining <= 0) {
        clearSelection();
      }
    }
  };

  const handleItemClick = (e: MouseEvent, item: PlacedFurniture) => {
    if (!buildMode || activeFurnitureId) return;
    e.stopPropagation();
    playSfx("ui-click");
    startMovingItem(item.instanceId, item.rotation);
  };

  const handleItemRightClick = (e: MouseEvent, item: PlacedFurniture) => {
    if (!buildMode) return;
    e.preventDefault();
    e.stopPropagation();
    playSfx("ui-click");
    setSaveFeedback(null);
    if (movingInstanceId === item.instanceId) {
      clearSelection();
    }
    removePlacedItem(item.instanceId);
  };

  const handleSaveLayout = async () => {
    if (!layout || savingLayout) return;
    setSavingLayout(true);
    setSaveFeedback(null);
    setSaveErrorMsg(null);

    try {
      const res = await fetch("/api/game/layout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: layout.locationId,
          items: layout.items,
        }),
      });
      const json = (await res.json()) as {
        layout?: typeof layout;
        charmScore?: number;
        inventory?: typeof inventory;
        error?: string;
      };

      if (!res.ok || !json.layout || typeof json.charmScore !== "number" || !json.inventory) {
        setSaveFeedback("error");
        setSaveErrorMsg(json.error ?? "Failed to save layout.");
        setSavingLayout(false);
        return;
      }

      commitSavedLayout(json.layout, json.charmScore, json.inventory);
      playSfx("ui-pop");
      setSaveFeedback("saved");
      window.setTimeout(() => setSaveFeedback(null), 2600);
    } catch {
      setSaveFeedback("error");
      setSaveErrorMsg("Network error while saving layout.");
      setSavingLayout(false);
    }
  };

  const handlePetMascot = () => {
    playSfx("meow-1");
    setMascotLineIdx((prev) => (prev + 1) % MASCOT_LINES.length);
    const id = Date.now() + Math.random();
    const mascotPos = gridToScreen({ x: 1.65, y: 2.75 }, ISO_CFG);
    setHearts((prev) => [
      ...prev.slice(-5),
      {
        id,
        x: mascotPos.x + (Math.random() * 24 - 12),
        y: mascotPos.y - 42,
      },
    ]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1150);
  };

  if (!layout || !save) return null;

  const locationDef = LOCATIONS[layout.locationId];
  const gw = layout.gridWidth;
  const gh = layout.gridHeight;

  const floorTop = gridToScreen({ x: 0, y: 0 }, ISO_CFG);
  const floorRight = gridToScreen({ x: gw, y: 0 }, ISO_CFG);
  const floorBottom = gridToScreen({ x: gw, y: gh }, ISO_CFG);
  const floorLeft = gridToScreen({ x: 0, y: gh }, ISO_CFG);
  const wallHeight = 132;
  const slabDepth = 18;

  const mascotScreen = gridToScreen({ x: 1.65, y: 2.75 }, ISO_CFG);

  return (
    <div className="relative flex-1 w-full flex flex-col items-center justify-center overflow-hidden px-4 pb-3 pt-1">
      <div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={() => setHoveredTile(null)}
        onClick={handleFloorClick}
        className={`relative w-full max-w-[1060px] aspect-[1040/620] select-none rounded-[2rem] border-4 border-walnut/15 overflow-hidden shadow-[0_14px_34px_rgba(107,68,35,0.14)] ${
          buildMode && activeFurnitureId ? "cursor-crosshair" : ""
        }`}
        style={{
          background: "radial-gradient(circle at 50% 25%, var(--color-cream-soft) 0%, var(--color-oat) 100%)",
        }}
      >
        <svg
          viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
          className="absolute inset-0 h-full w-full pointer-events-none"
        >
          <defs>
            <linearGradient id="leftWallGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={locationDef.wallColor} />
              <stop offset="100%" stopColor="var(--color-wall-left-end)" />
            </linearGradient>
            <linearGradient id="rightWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-wall-right-start)" />
              <stop offset="100%" stopColor="var(--color-wall-right-end)" />
            </linearGradient>
            <pattern id="woodPlankPattern" width="32" height="16" patternUnits="userSpaceOnUse">
              <rect width="32" height="16" fill={locationDef.floorColor} />
              <path
                d="M0 8 H32 M16 0 V8 M0 8 V16"
                stroke="var(--color-plank-line)"
                strokeWidth="0.7"
                opacity="0.35"
              />
            </pattern>
          </defs>

          <polygon
            points={`${floorLeft.x},${floorLeft.y} ${floorTop.x},${floorTop.y} ${floorTop.x},${floorTop.y - wallHeight} ${floorLeft.x},${floorLeft.y - wallHeight}`}
            fill="url(#leftWallGrad)"
            stroke="var(--color-walnut)"
            strokeOpacity="0.28"
            strokeWidth="2"
          />
          <polygon
            points={`${floorTop.x},${floorTop.y} ${floorRight.x},${floorRight.y} ${floorRight.x},${floorRight.y - wallHeight} ${floorTop.x},${floorTop.y - wallHeight}`}
            fill="url(#rightWallGrad)"
            stroke="var(--color-walnut)"
            strokeOpacity="0.28"
            strokeWidth="2"
          />

          <polygon
            points={`${floorLeft.x},${floorLeft.y} ${floorTop.x},${floorTop.y} ${floorTop.x},${floorTop.y - 34} ${floorLeft.x},${floorLeft.y - 34}`}
            fill="var(--color-wainscot-left)"
            opacity="0.45"
          />
          <polygon
            points={`${floorTop.x},${floorTop.y} ${floorRight.x},${floorRight.y} ${floorRight.x},${floorRight.y - 34} ${floorTop.x},${floorTop.y - 34}`}
            fill="var(--color-wainscot-right)"
            opacity="0.45"
          />

          <g>
            <polygon
              points={`${floorTop.x - 210},${floorTop.y + 42} ${floorTop.x - 105},${floorTop.y - 10} ${floorTop.x - 105},${floorTop.y - 84} ${floorTop.x - 210},${floorTop.y - 32}`}
              fill={phaseTint.ambient}
              stroke="var(--color-walnut)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {phase === "evening" ? (
              <g fill="var(--color-star)" opacity="0.9">
                <circle cx={floorTop.x - 180} cy={floorTop.y - 18} r="2.2" />
                <circle cx={floorTop.x - 140} cy={floorTop.y - 45} r="1.8" />
                <circle cx={floorTop.x - 155} cy={floorTop.y - 10} r="1.4" />
              </g>
            ) : null}
            <line
              x1={floorTop.x - 157}
              y1={floorTop.y + 16}
              x2={floorTop.x - 157}
              y2={floorTop.y - 58}
              stroke="var(--color-walnut)"
              strokeWidth="2"
            />
          </g>

          <g>
            <polygon
              points={`${floorTop.x + 110},${floorTop.y - 12} ${floorTop.x + 215},${floorTop.y + 40} ${floorTop.x + 215},${floorTop.y - 34} ${floorTop.x + 110},${floorTop.y - 86}`}
              fill={phaseTint.ambient}
              stroke="var(--color-walnut)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <line
              x1={floorTop.x + 162}
              y1={floorTop.y + 14}
              x2={floorTop.x + 162}
              y2={floorTop.y - 60}
              stroke="var(--color-walnut)"
              strokeWidth="2"
            />
          </g>

          <polygon
            points={`${floorLeft.x},${floorLeft.y} ${floorBottom.x},${floorBottom.y} ${floorBottom.x},${floorBottom.y + slabDepth} ${floorLeft.x},${floorLeft.y + slabDepth}`}
            fill="var(--color-slab-left)"
            stroke="var(--color-walnut)"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />
          <polygon
            points={`${floorBottom.x},${floorBottom.y} ${floorRight.x},${floorRight.y} ${floorRight.x},${floorRight.y + slabDepth} ${floorBottom.x},${floorBottom.y + slabDepth}`}
            fill="var(--color-slab-right)"
            stroke="var(--color-walnut)"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />

          <polygon
            points={`${floorTop.x},${floorTop.y} ${floorRight.x},${floorRight.y} ${floorBottom.x},${floorBottom.y} ${floorLeft.x},${floorLeft.y}`}
            fill="url(#woodPlankPattern)"
            stroke="var(--color-walnut)"
            strokeOpacity="0.35"
            strokeWidth="2"
          />

          {Array.from({ length: gw }, (_, x) =>
            Array.from({ length: gh }, (__, y) => {
              const even = (x + y) % 2 === 0;
              return (
                <polygon
                  key={`${x}-${y}`}
                  points={tilePolygonPoints(x, y)}
                  fill={even ? "rgba(255,253,249,0.14)" : "rgba(107,68,35,0.03)"}
                  stroke={buildMode ? "var(--color-walnut)" : "rgba(107,68,35,0.09)"}
                  strokeOpacity={buildMode ? 0.34 : 0.45}
                  strokeWidth={buildMode ? 1 : 0.6}
                  strokeDasharray={buildMode ? "4 3" : undefined}
                />
              );
            }),
          )}

          {buildMode && hoveredTile && !activeFurnitureId ? (
            <polygon
              points={tilePolygonPoints(hoveredTile.x, hoveredTile.y)}
              fill="rgba(244, 201, 93, 0.25)"
              stroke="var(--color-walnut)"
              strokeWidth="1.5"
            />
          ) : null}

          {buildMode && ghostCandidate
            ? ghostTiles.map((tile) => (
                <polygon
                  key={`ghost-${tile.x}-${tile.y}`}
                  points={tilePolygonPoints(tile.x, tile.y)}
                  fill={ghostValid ? "rgba(138, 177, 125, 0.5)" : "rgba(232, 135, 153, 0.55)"}
                  stroke={ghostValid ? "var(--color-valid-stroke)" : "var(--color-invalid-stroke)"}
                  strokeWidth="2"
                />
              ))
            : null}
        </svg>

        <div className="absolute inset-0 pointer-events-none">
          {sortedItems.map((item) => {
            const def = FURNITURE_CATALOG[item.furnitureId];
            if (!def) return null;
            const isBeingMoved = movingInstanceId === item.instanceId;
            const footprint = getRotatedFootprint(def.width, def.height, item.rotation);
            const center = gridToScreen(
              { x: item.x + footprint.width / 2, y: item.y + footprint.height / 2 },
              ISO_CFG,
            );
            const isRug = item.furnitureId === "cozy-rug";
            const isLighting = def.category === "lighting";
            const maxSpan = Math.max(footprint.width, footprint.height);
            const sizePx = isRug ? 112 : maxSpan > 1 ? 86 : 64;
            const rotStyle = ROTATION_STYLES[item.rotation];
            const zIdx = isRug ? 10 : Math.round((item.x + item.y + 4) * 10);

            return (
              <div
                key={item.instanceId}
                onClick={(e) => handleItemClick(e, item)}
                onContextMenu={(e) => handleItemRightClick(e, item)}
                title={
                  buildMode
                    ? `${def.name} (click to move, right-click to store)`
                    : `${def.name} (+${def.charm} Charm)`
                }
                style={{
                  left: `${(center.x / STAGE_W) * 100}%`,
                  top: `${(center.y / STAGE_H) * 100}%`,
                  width: `${(sizePx / STAGE_W) * 100}%`,
                  zIndex: zIdx,
                  transform: `translate(-50%, ${isRug ? "-52%" : "-74%"})`,
                }}
                className={`group absolute transition-opacity ${
                  buildMode && !activeFurnitureId
                    ? "pointer-events-auto cursor-grab hover:brightness-105"
                    : buildMode
                      ? "pointer-events-auto"
                      : ""
                } ${isBeingMoved ? "opacity-30" : "opacity-100"}`}
              >
                {isLighting ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full blur-md"
                    style={{
                      background: "radial-gradient(circle, rgba(255,219,122,0.85) 0%, transparent 72%)",
                      opacity: phaseTint.lampOpacity,
                    }}
                  />
                ) : null}
                <img
                  src={furnitureAsset(def.assetId)}
                  alt={def.name}
                  draggable={false}
                  className={`w-full h-auto drop-shadow-[0_3px_3px_rgba(59,40,32,0.16)] ${
                    rotStyle.backTone ? "brightness-95" : ""
                  }`}
                  style={{
                    transform: rotStyle.transform,
                  }}
                />
                {buildMode && !activeFurnitureId ? (
                  <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-cream-soft/90 border border-walnut/25 px-1.5 py-0.2 text-[9px] font-bold text-walnut opacity-0 group-hover:opacity-100">
                    {item.rotation * 90}°
                  </span>
                ) : null}
              </div>
            );
          })}

          {buildMode && ghostCandidate && activeFurnitureId ? (() => {
            const def = FURNITURE_CATALOG[activeFurnitureId];
            if (!def) return null;
            const footprint = getRotatedFootprint(def.width, def.height, ghostCandidate.rotation);
            const center = gridToScreen(
              {
                x: ghostCandidate.x + footprint.width / 2,
                y: ghostCandidate.y + footprint.height / 2,
              },
              ISO_CFG,
            );
            const isRug = activeFurnitureId === "cozy-rug";
            const maxSpan = Math.max(footprint.width, footprint.height);
            const sizePx = isRug ? 112 : maxSpan > 1 ? 86 : 64;
            const rotStyle = ROTATION_STYLES[ghostCandidate.rotation];

            return (
              <div
                style={{
                  left: `${(center.x / STAGE_W) * 100}%`,
                  top: `${(center.y / STAGE_H) * 100}%`,
                  width: `${(sizePx / STAGE_W) * 100}%`,
                  zIndex: 999,
                  transform: `translate(-50%, ${isRug ? "-52%" : "-74%"})`,
                }}
                className="pointer-events-none absolute opacity-75"
              >
                <img
                  src={furnitureAsset(def.assetId)}
                  alt={def.name}
                  draggable={false}
                  className="w-full h-auto"
                  style={{
                    transform: rotStyle.transform,
                    filter: ghostValid
                      ? "drop-shadow(0 0 6px rgba(101,140,89,0.75))"
                      : "drop-shadow(0 0 6px rgba(232,135,153,0.9)) sepia(0.35)",
                  }}
                />
              </div>
            );
          })() : null}

          <div
            style={{
              left: `${(mascotScreen.x / STAGE_W) * 100}%`,
              top: `${(mascotScreen.y / STAGE_H) * 100}%`,
              zIndex: 90,
              transform: "translate(-50%, -74%)",
            }}
            className="absolute pointer-events-auto"
          >
            {!buildMode ? (
              <div className="absolute bottom-[92%] left-1/2 -translate-x-1/4 mb-1 z-30 w-max">
                <MangaBubble
                  lineIndex={mascotLineIdx}
                  onNextLine={() => setMascotLineIdx((prev) => (prev + 1) % MASCOT_LINES.length)}
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePetMascot();
              }}
              title="Pet Mochi the calico cat"
              className="group relative cursor-pointer focus:outline-none"
            >
              <img
                src={catAsset("calico")}
                alt="Mochi the Calico Cat"
                draggable={false}
                className="w-16 h-16 transition-transform duration-150 group-hover:scale-105 group-active:scale-95 drop-shadow-[0_4px_4px_rgba(59,40,32,0.18)]"
              />
            </button>
          </div>

          {hearts.map((heart) => (
            <img
              key={heart.id}
              src={uiAsset("heart")}
              alt=""
              style={{
                left: `${(heart.x / STAGE_W) * 100}%`,
                top: `${(heart.y / STAGE_H) * 100}%`,
                zIndex: 250,
              }}
              className="pointer-events-none absolute h-5 w-5 animate-float-heart"
            />
          ))}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-colors duration-700"
          style={{ backgroundColor: phaseTint.overlay }}
        />

        <div className="pointer-events-none absolute top-3.5 left-4 z-30 flex items-center gap-2">
          <div className="rounded-full bg-cream-soft/90 border-2 border-walnut/20 px-3 py-1 text-xs font-bold text-walnut shadow-sm">
            {locationDef.name} ({gw}×{gh})
          </div>
          {buildMode && hoveredTile ? (
            <div className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-mono text-cream-soft">
              Tile ({hoveredTile.x}, {hoveredTile.y})
            </div>
          ) : null}
        </div>

        {buildMode ? (
          <div className="absolute top-3.5 right-4 z-30 flex items-center gap-2">
            {saveFeedback === "saved" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-matcha text-ink border-2 border-walnut px-3 py-1 text-xs font-bold shadow-sm">
                <Check className="h-3.5 w-3.5" />
                Saved!
              </span>
            ) : null}
            {saveFeedback === "error" && saveErrorMsg ? (
              <span className="rounded-full bg-sakura text-ink border-2 border-walnut px-3 py-1 text-xs font-bold">
                {saveErrorMsg}
              </span>
            ) : null}

            {movingInstanceId ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSfx("ui-click");
                  removePlacedItem(movingInstanceId);
                  clearSelection();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-sakura border-2 border-walnut px-3 py-1.5 text-xs font-bold text-ink shadow-btn cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Store Item
              </button>
            ) : null}

            {activeFurnitureId ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSfx("ui-click");
                    rotatePlacement();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cream-soft border-2 border-walnut px-3 py-1.5 text-xs font-bold text-ink shadow-btn cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Rotate (R)
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearSelection();
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-oat border-2 border-walnut px-2.5 py-1.5 text-xs font-bold text-ink shadow-btn cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
              </>
            ) : null}

            {dirtyLayout ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSfx("ui-click");
                  clearSelection();
                  discardLayoutChanges();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-oat border-2 border-walnut px-3 py-1.5 text-xs font-bold text-ink shadow-btn cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Discard
              </button>
            ) : null}

            <button
              type="button"
              disabled={savingLayout}
              onClick={(e) => {
                e.stopPropagation();
                void handleSaveLayout();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-matcha border-2 border-walnut px-4 py-1.5 text-xs font-bold text-ink shadow-btn hover:bg-matcha/90 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingLayout ? "Saving..." : "Save Layout"}</span>
            </button>
          </div>
        ) : null}
      </div>

      {buildMode ? (
        <div className="mt-2.5 w-full max-w-[1060px] rounded-2xl border-2 border-walnut/20 bg-cream-soft/95 px-4 py-2.5 shadow-[0_6px_0_rgba(59,40,32,0.1)]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-walnut" />
              <span className="font-display text-sm font-bold text-ink">
                Storage Palette
              </span>
              <span className="text-xs text-ink-muted">
                Click an item below to place, click floor items to move, right-click to store.
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize cursor-pointer ${
                  categoryFilter === "all"
                    ? "bg-walnut text-cream-soft"
                    : "bg-oat text-ink-muted hover:text-ink"
                }`}
              >
                all
              </button>
              {FURNITURE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-walnut text-cream-soft"
                      : "bg-oat text-ink-muted hover:text-ink"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {storageFurniture.length === 0 ? (
            <p className="py-2 text-xs text-ink-muted">
              No stored furniture in this category. Right-click a placed item on the floor to store it.
            </p>
          ) : (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {storageFurniture.map((entry) => {
                const def = FURNITURE_CATALOG[entry.itemId];
                if (!def) return null;
                const isSelected = selectedFurnitureId === entry.itemId;
                return (
                  <button
                    key={entry.itemId}
                    type="button"
                    onClick={() => {
                      playSfx("ui-click");
                      selectFurniture(isSelected ? null : entry.itemId);
                    }}
                    className={`shrink-0 flex items-center gap-2.5 rounded-xl border-2 px-3 py-1.5 text-left transition cursor-pointer ${
                      isSelected
                        ? "border-walnut bg-sakura/35 shadow-btn"
                        : "border-walnut/15 bg-oat/70 hover:bg-oat"
                    }`}
                  >
                    <img
                      src={furnitureAsset(def.assetId)}
                      alt={def.name}
                      className="h-9 w-9 shrink-0"
                    />
                    <div>
                      <div className="font-display text-xs font-bold text-ink flex items-center gap-1.5">
                        <span>{def.name}</span>
                        <span className="rounded-full bg-cream-soft px-1.5 py-0.2 text-[10px] border border-walnut/15">
                          ×{entry.quantity}
                        </span>
                      </div>
                      <div className="text-[10px] text-ink-muted">
                        {def.width}×{def.height} · +{def.charm} Charm
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
