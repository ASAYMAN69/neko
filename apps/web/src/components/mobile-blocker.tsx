import type { ReactNode } from "react";
import { Coffee, Monitor } from "lucide-react";

export function MobileBlocker({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex lg:hidden min-h-screen w-full bg-cream text-ink items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-cream-soft border-4 border-walnut/20 p-8 text-center shadow-[0_8px_0_rgba(59,40,32,0.12)]">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sakura/40 border-2 border-sakura-deep/40 text-walnut">
            <Monitor className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink mb-3">
            Desktop Café Only!
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted mb-5">
            Café Neko requires a desktop or laptop viewport at least{" "}
            <span className="font-semibold text-walnut">1024px</span> wide.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-oat px-4 py-2 text-xs font-medium text-walnut">
            <Coffee className="h-4 w-4 text-sakura-deep" />
            <span>Resize your window or switch to a larger screen</span>
          </div>
        </div>
      </div>
      <div className="hidden lg:block">{children}</div>
    </>
  );
}
