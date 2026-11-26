"use client";

import { bgmAsset, sfxAsset, type BgmAssetId, type SfxAssetId } from "@neko/assets";
import { useAudioStore } from "@/store/audio-store";

let bgmEl: HTMLAudioElement | null = null;
let loadedTrack: BgmAssetId | null = null;
let storeUnsubscribe: (() => void) | null = null;

function ensureSyncSubscription() {
  if (storeUnsubscribe || typeof window === "undefined") return;
  storeUnsubscribe = useAudioStore.subscribe((state) => {
    if (!bgmEl) return;
    bgmEl.muted = state.muted;
    bgmEl.volume = state.bgmVolume;
  });
}

export function playSfx(id: SfxAssetId): void {
  if (typeof window === "undefined") return;
  const { muted, sfxVolume } = useAudioStore.getState();
  if (muted || sfxVolume <= 0) return;

  const audio = new Audio(sfxAsset(id));
  audio.volume = sfxVolume;
  void audio.play().catch(() => {});
}

export function startBgm(trackId?: BgmAssetId): void {
  if (typeof window === "undefined") return;
  ensureSyncSubscription();

  const store = useAudioStore.getState();
  const targetTrack = trackId ?? store.currentTrackId;

  if (!bgmEl) {
    bgmEl = new Audio(bgmAsset(targetTrack));
    bgmEl.loop = true;
    loadedTrack = targetTrack;
  } else if (loadedTrack !== targetTrack) {
    bgmEl.pause();
    bgmEl.src = bgmAsset(targetTrack);
    bgmEl.load();
    loadedTrack = targetTrack;
  }

  if (store.currentTrackId !== targetTrack) {
    store.setCurrentTrack(targetTrack);
  }

  bgmEl.muted = store.muted;
  bgmEl.volume = store.bgmVolume;

  void bgmEl
    .play()
    .then(() => {
      useAudioStore.getState().setPlaying(true);
    })
    .catch(() => {
      useAudioStore.getState().setPlaying(false);
    });
}

export function switchBgm(trackId: BgmAssetId): void {
  useAudioStore.getState().setCurrentTrack(trackId);
  if (useAudioStore.getState().playing) {
    startBgm(trackId);
  }
}

export function toggleBgmPlayback(): void {
  if (typeof window === "undefined") return;
  const store = useAudioStore.getState();
  if (store.playing && bgmEl) {
    bgmEl.pause();
    store.setPlaying(false);
    return;
  }
  startBgm(store.currentTrackId);
}

export function stopBgm(): void {
  if (bgmEl) {
    bgmEl.pause();
    bgmEl.currentTime = 0;
  }
  useAudioStore.getState().setPlaying(false);
}
