"use client";

import { useEffect } from "react";
import {
  Clock,
  LogOut,
  Paintbrush,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { uiAsset, type BgmAssetId } from "@neko/assets";
import { formatClockTime, getDayPhase } from "@neko/game-engine";
import { CafeStage } from "@/components/cafe-stage";
import { authClient } from "@/lib/auth-client";
import { playSfx, stopBgm, switchBgm, toggleBgmPlayback } from "@/lib/audio";
import { useAudioStore } from "@/store/audio-store";
import { useGameStore } from "@/store/game-store";
import { useUiStore } from "@/store/ui-store";

const BGM_TRACKS: { id: BgmAssetId; label: string }[] = [
  { id: "cozy-lofi", label: "Cozy Lo-Fi" },
  { id: "cafe-bossa", label: "Café Bossa" },
];

function isBgmAssetId(value: string): value is BgmAssetId {
  return value === "cozy-lofi" || value === "cafe-bossa";
}

const PHASE_LABELS: Record<ReturnType<typeof getDayPhase>, string> = {
  morning: "Morning",
  morning_rush: "Morning Rush",
  afternoon: "Afternoon",
  sunset_rush: "Sunset Glow",
  evening: "Starlight",
};

interface GameShellProps {
  onSignedOut: () => void;
}

export function GameShell({ onSignedOut }: GameShellProps) {
  const save = useGameStore((s) => s.save);
  const clock = useGameStore((s) => s.clock);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const togglePaused = useGameStore((s) => s.togglePaused);
  const tickClock = useGameStore((s) => s.tickClock);
  const resetGame = useGameStore((s) => s.resetGame);

  const buildMode = useUiStore((s) => s.buildMode);
  const setBuildMode = useUiStore((s) => s.setBuildMode);

  const muted = useAudioStore((s) => s.muted);
  const bgmVolume = useAudioStore((s) => s.bgmVolume);
  const sfxVolume = useAudioStore((s) => s.sfxVolume);
  const currentTrackId = useAudioStore((s) => s.currentTrackId);
  const playing = useAudioStore((s) => s.playing);
  const toggleMuted = useAudioStore((s) => s.toggleMuted);
  const setBgmVolume = useAudioStore((s) => s.setBgmVolume);
  const setSfxVolume = useAudioStore((s) => s.setSfxVolume);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const delta = Math.min(200, now - lastTime);
      lastTime = now;
      tickClock(delta);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [tickClock]);

  if (!save) return null;

  const dayPhase = getDayPhase(clock.timeOfDay);

  const handleSignOut = async () => {
    playSfx("ui-click");
    stopBgm();
    await authClient.signOut();
    resetGame();
    onSignedOut();
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-cream">
      <header className="w-full px-4 pt-3 pb-1">
        <div className="mx-auto max-w-[1220px] rounded-2xl border-2 border-walnut/20 bg-cream-soft/95 px-4 py-2 shadow-[0_4px_0_rgba(59,40,32,0.1)] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-sakura/35 border border-sakura-deep/40 px-3 py-1 font-display text-sm font-bold text-ink">
              {save.cafeName}
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-sakura/25 border border-sakura-deep/30 px-3 py-1">
              <img src={uiAsset("heart")} alt="Charm" className="h-4 w-4" />
              <span className="font-display text-sm font-bold text-ink">{save.charmScore}</span>
              <span className="text-[11px] font-semibold text-walnut">Charm</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-oat/75 border border-walnut/15 px-3 py-1">
            <Clock className="h-4 w-4 text-walnut" />
            <span className="font-display text-xs font-bold text-ink">
              Day {clock.dayNumber} · {formatClockTime(clock.timeOfDay)}
            </span>
            <span className="rounded-full bg-cream-soft px-2 py-0.5 text-[10px] font-bold text-walnut border border-walnut/10">
              {PHASE_LABELS[dayPhase]}
            </span>

            <div className="flex items-center gap-1 ml-1">
              <button
                type="button"
                onClick={() => {
                  playSfx("ui-click");
                  togglePaused();
                }}
                aria-label={clock.paused ? "Resume clock" : "Pause clock"}
                className={`rounded-full p-1 text-xs font-bold border cursor-pointer ${
                  clock.paused
                    ? "bg-sakura border-walnut text-ink"
                    : "bg-cream-soft border-walnut/20 text-ink-muted hover:text-ink"
                }`}
              >
                {clock.paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              </button>
              {([1, 2, 4] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    playSfx("ui-click");
                    setSpeed(speed);
                  }}
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold border cursor-pointer ${
                    !clock.paused && clock.speedMultiplier === speed
                      ? "bg-walnut text-cream-soft border-walnut"
                      : "bg-cream-soft text-ink-muted border-walnut/20 hover:text-ink"
                  }`}
                >
                  {speed}×
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSfx("ui-pop");
                setBuildMode(!buildMode);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-walnut px-3.5 py-1.5 font-display text-xs font-bold shadow-btn cursor-pointer transition ${
                buildMode
                  ? "bg-honey text-ink"
                  : "bg-matcha/85 hover:bg-matcha text-ink"
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>{buildMode ? "Done Decorating" : "Decorate"}</span>
            </button>

            <div className="flex items-center gap-1.5 rounded-full bg-oat/80 border border-walnut/15 px-2.5 py-1">
              <button
                type="button"
                onClick={() => {
                  playSfx("ui-click");
                  toggleBgmPlayback();
                }}
                title={playing ? "Pause Café BGM" : "Play Café BGM"}
                className="inline-flex items-center gap-1 rounded-full bg-cream-soft border border-walnut/20 px-2 py-0.5 text-[11px] font-bold text-ink cursor-pointer hover:bg-white"
              >
                <img src={uiAsset("music-note")} alt="" className="h-3.5 w-3.5" />
                <span>{playing ? "BGM On" : "Play BGM"}</span>
              </button>

              <select
                aria-label="Select background music track"
                value={currentTrackId}
                onChange={(e) => {
                  if (!isBgmAssetId(e.target.value)) return;
                  playSfx("ui-click");
                  switchBgm(e.target.value);
                }}
                className="rounded-lg bg-cream-soft border border-walnut/15 px-1.5 py-0.5 text-[11px] font-semibold text-ink outline-none cursor-pointer"
              >
                {BGM_TRACKS.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => toggleMuted()}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                className="p-0.5 text-ink hover:opacity-75 cursor-pointer"
              >
                {muted ? <VolumeX className="h-4 w-4 text-sakura-deep" /> : <Volume2 className="h-4 w-4 text-walnut" />}
              </button>

              <input
                type="range"
                aria-label="BGM volume"
                title="BGM volume"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : bgmVolume}
                onChange={(e) => setBgmVolume(Number(e.target.value))}
                className="w-12 accent-walnut cursor-pointer"
              />
              <span className="text-[10px] font-bold text-ink-muted">SFX</span>
              <input
                type="range"
                aria-label="SFX volume"
                title="SFX volume"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : sfxVolume}
                onChange={(e) => setSfxVolume(Number(e.target.value))}
                className="w-12 accent-sakura-deep cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              title="Sign Out"
              className="inline-flex items-center gap-1 rounded-full bg-cream-soft border-2 border-walnut/25 px-3 py-1.5 text-xs font-bold text-ink-muted hover:text-ink hover:border-walnut cursor-pointer transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <CafeStage />
    </div>
  );
}
