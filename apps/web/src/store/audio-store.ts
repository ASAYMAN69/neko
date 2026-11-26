"use client";

import { create } from "zustand";
import type { BgmAssetId } from "@neko/assets";

interface AudioState {
  muted: boolean;
  bgmVolume: number;
  sfxVolume: number;
  currentTrackId: BgmAssetId;
  playing: boolean;
  toggleMuted: () => void;
  setBgmVolume: (volume: number) => void;
  setSfxVolume: (volume: number) => void;
  setCurrentTrack: (trackId: BgmAssetId) => void;
  setPlaying: (playing: boolean) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  muted: false,
  bgmVolume: 0.4,
  sfxVolume: 0.65,
  currentTrackId: "cozy-lofi",
  playing: false,
  toggleMuted: () => set((state) => ({ muted: !state.muted })),
  setBgmVolume: (bgmVolume) => set({ bgmVolume: Math.max(0, Math.min(1, bgmVolume)) }),
  setSfxVolume: (sfxVolume) => set({ sfxVolume: Math.max(0, Math.min(1, sfxVolume)) }),
  setCurrentTrack: (currentTrackId) => set({ currentTrackId }),
  setPlaying: (playing) => set({ playing }),
}));
