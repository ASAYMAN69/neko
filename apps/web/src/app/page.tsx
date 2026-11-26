"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { catAsset } from "@neko/assets";
import { BootstrapResponseSchema } from "@neko/shared";
import { AuthScreen } from "@/components/auth-screen";
import { GameShell } from "@/components/game-shell";
import { authClient } from "@/lib/auth-client";
import { useGameStore } from "@/store/game-store";

export default function HomePage() {
  const { data: session, isPending } = authClient.useSession();
  const save = useGameStore((s) => s.save);
  const hydrateBootstrap = useGameStore((s) => s.hydrateBootstrap);
  const resetGame = useGameStore((s) => s.resetGame);

  const [bootstrapping, setBootstrapping] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const loadBootstrap = useCallback(async () => {
    setBootstrapping(true);
    setBootstrapError(null);
    try {
      const res = await fetch("/api/game/bootstrap", { cache: "no-store" });
      if (res.status === 401) {
        resetGame();
        return;
      }
      if (!res.ok) {
        setBootstrapError("Could not load your café save. Please try again.");
        return;
      }
      const json: unknown = await res.json();
      const parsed = BootstrapResponseSchema.safeParse(json);
      if (!parsed.success) {
        setBootstrapError("Received an unexpected response from the server.");
        return;
      }
      hydrateBootstrap(parsed.data);
    } catch {
      setBootstrapError("Failed to connect to the server.");
    } finally {
      setBootstrapping(false);
    }
  }, [hydrateBootstrap, resetGame]);

  useEffect(() => {
    if (session?.user && !save && !bootstrapping && !bootstrapError) {
      void loadBootstrap();
    }
  }, [bootstrapError, bootstrapping, loadBootstrap, save, session]);

  if (isPending) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center gap-3 bg-cream">
        <img src={catAsset("calico")} alt="Loading Café Neko" className="h-20 w-20 animate-bounce" />
        <div className="inline-flex items-center gap-2 font-display text-sm font-bold text-walnut">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading...</span>
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <AuthScreen
        onAuthenticated={() => {
          void loadBootstrap();
        }}
      />
    );
  }

  if (bootstrapError) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center p-8 bg-cream">
        <div className="rounded-3xl border-4 border-walnut/20 bg-cream-soft p-8 text-center max-w-md shadow-[0_8px_0_rgba(59,40,32,0.12)]">
          <img src={catAsset("calico")} alt="Café Neko" className="h-20 w-20 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-ink mb-2">Couldn&apos;t load café</h2>
          <p className="text-sm text-ink-muted mb-5">{bootstrapError}</p>
          <button
            type="button"
            onClick={() => void loadBootstrap()}
            className="inline-flex items-center gap-2 rounded-full bg-sakura border-2 border-walnut px-5 py-2.5 font-display text-sm font-bold text-ink shadow-btn cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      </main>
    );
  }

  if (!save || bootstrapping) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center gap-3 bg-cream">
        <img src={catAsset("calico")} alt="Loading Café" className="h-20 w-20 animate-bounce" />
        <div className="inline-flex items-center gap-2 font-display text-sm font-bold text-walnut">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading café...</span>
        </div>
      </main>
    );
  }

  return (
    <GameShell
      onSignedOut={() => {
        setBootstrapError(null);
      }}
    />
  );
}
