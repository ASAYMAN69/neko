import {
  ASSET_MANIFEST,
  type BgmAssetId,
  type CatAssetId,
  type FurnitureAssetId,
  type SfxAssetId,
  type UiAssetId,
} from "./generated-manifest";

export const catAsset = (id: CatAssetId) => ASSET_MANIFEST.cats[id];
export const furnitureAsset = (id: FurnitureAssetId) => ASSET_MANIFEST.furniture[id];
export const uiAsset = (id: UiAssetId) => ASSET_MANIFEST.ui[id];
export const sfxAsset = (id: SfxAssetId) => ASSET_MANIFEST.sfx[id];
export const bgmAsset = (id: BgmAssetId) => ASSET_MANIFEST.bgm[id];
