"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Cat, Coffee, Eye, EyeOff, Loader2, LogIn, Sparkles, UserPlus } from "lucide-react";
import { catAsset } from "@neko/assets";
import { LoginInputSchema, RegisterInputSchema } from "@neko/shared";
import { authClient } from "@/lib/auth-client";
import { playSfx } from "@/lib/audio";

type AuthTab = "signin" | "register";

interface AuthScreenProps {
  onAuthenticated: () => void;
}

function friendlyAuthError(rawMessage: string | undefined, tab: AuthTab): string {
  const msg = (rawMessage ?? "").toLowerCase();
  if (msg.includes("username") && (msg.includes("taken") || msg.includes("exists") || msg.includes("unique"))) {
    return "Username is already taken.";
  }
  if (msg.includes("email") && (msg.includes("exists") || msg.includes("used") || msg.includes("unique"))) {
    return "An account with that email already exists.";
  }
  if (msg.includes("invalid") || msg.includes("credential") || msg.includes("password")) {
    return tab === "signin"
      ? "Incorrect email/username or password."
      : "Please check your registration details and try again.";
  }
  return rawMessage || "Something went wrong. Please try again.";
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [tab, setTab] = useState<AuthTab>("signin");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchTab = (next: AuthTab) => {
    playSfx("ui-click");
    setTab(next);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === "signin") {
      const parsed = LoginInputSchema.safeParse({ identifier, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Enter your email or username and password.");
        return;
      }

      setSubmitting(true);
      try {
        const cleanId = parsed.data.identifier;
        const result = cleanId.includes("@")
          ? await authClient.signIn.email({
              email: cleanId,
              password: parsed.data.password,
            })
          : await authClient.signIn.username({
              username: cleanId,
              password: parsed.data.password,
            });

        if (result.error) {
          setError(friendlyAuthError(result.error.message, "signin"));
          return;
        }

        playSfx("ui-pop");
        onAuthenticated();
      } catch {
        setError("Could not reach the server. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = RegisterInputSchema.safeParse({ email, username, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email, username, and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        email: parsed.data.email,
        username: parsed.data.username,
        name: parsed.data.username,
        password: parsed.data.password,
      });

      if (result.error) {
        setError(friendlyAuthError(result.error.message, "register"));
        return;
      }

      playSfx("ui-pop");
      onAuthenticated();
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-8 relative overflow-hidden bg-cream">
      <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full blur-3xl opacity-45 bg-sakura" />
      <div className="pointer-events-none absolute -bottom-28 -right-28 h-[26rem] w-[26rem] rounded-full blur-3xl opacity-40 bg-matcha" />

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-12 gap-6 items-stretch">
        <section className="col-span-7 rounded-[2rem] border-4 border-walnut/20 p-8 flex flex-col justify-between relative overflow-hidden bg-cream-soft shadow-[0_6px_0_rgba(59,40,32,0.14)]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-sakura/35 border border-sakura-deep/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-walnut mb-5">
              <Sparkles className="h-3.5 w-3.5 text-sakura-deep" />
              <span>Sakura Alley</span>
            </div>

            <h1 className="font-display text-5xl font-bold tracking-tight text-ink mb-3">
              Café Neko
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted max-w-md mb-6">
              Arrange your isometric cat café in Sakura Alley, watch the room shift from morning
              to evening, and save your layout to PostgreSQL.
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-oat/75 border-2 border-walnut/10 p-3.5">
                <Coffee className="h-5 w-5 text-walnut mb-1.5" />
                <div className="font-display text-sm font-semibold text-ink">Isometric Room</div>
                <p className="text-xs text-ink-muted mt-0.5">Place, rotate, and store café furniture.</p>
              </div>
              <div className="rounded-2xl bg-oat/75 border-2 border-walnut/10 p-3.5">
                <Cat className="h-5 w-5 text-sakura-deep mb-1.5" />
                <div className="font-display text-sm font-semibold text-ink">Mascot Cat</div>
                <p className="text-xs text-ink-muted mt-0.5">Interact with Mochi at the counter.</p>
              </div>
              <div className="rounded-2xl bg-oat/75 border-2 border-walnut/10 p-3.5">
                <Sparkles className="h-5 w-5 text-matcha-deep mb-1.5" />
                <div className="font-display text-sm font-semibold text-ink">Day &amp; Audio</div>
                <p className="text-xs text-ink-muted mt-0.5">Day-phase lighting and background tracks.</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-end justify-center gap-6 pt-4 border-t-2 border-dashed border-walnut/15">
            <div className="flex flex-col items-center">
              <img src={catAsset("sakura-cat")} alt="Sakura Cat" className="h-24 w-24 drop-shadow-sm" />
              <span className="text-[11px] font-semibold text-ink-muted mt-1">Sakura</span>
            </div>
            <div className="flex flex-col items-center -translate-y-2">
              <img src={catAsset("calico")} alt="Calico Mascot Cat" className="h-28 w-28 drop-shadow-md" />
              <span className="rounded-full bg-sakura/40 px-2.5 py-0.5 text-[11px] font-bold text-walnut mt-1">
                Mochi
              </span>
            </div>
            <div className="flex flex-col items-center">
              <img src={catAsset("matcha-cat")} alt="Matcha Cat" className="h-24 w-24 drop-shadow-sm" />
              <span className="text-[11px] font-semibold text-ink-muted mt-1">Matcha</span>
            </div>
          </div>
        </section>

        <section className="col-span-5 rounded-[2rem] border-4 border-walnut/20 p-7 flex flex-col justify-center bg-cream-soft shadow-[0_6px_0_rgba(59,40,32,0.14)]">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-oat p-1.5 mb-6 border border-walnut/15">
            <button
              type="button"
              onClick={() => switchTab("signin")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition ${
                tab === "signin"
                  ? "bg-cream-soft text-ink shadow-sm border border-walnut/15"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("register")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition ${
                tab === "register"
                  ? "bg-cream-soft text-ink shadow-sm border border-walnut/15"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>Create Account</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "signin" ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-walnut mb-1.5">
                  Email or Username
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username or you@example.com"
                  className="w-full rounded-xl border-2 border-walnut/20 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-sakura-deep transition"
                  required
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-walnut mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border-2 border-walnut/20 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-sakura-deep transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-walnut mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="w-full rounded-xl border-2 border-walnut/20 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-sakura-deep transition"
                    required
                  />
                  <p className="mt-1 text-[11px] text-ink-muted">
                    3–24 characters: letters, numbers, underscores.
                  </p>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-walnut mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={tab === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === "signin" ? "Enter your password" : "At least 8 characters"}
                  className="w-full rounded-xl border-2 border-walnut/20 bg-white px-3.5 py-2.5 pr-10 text-sm text-ink outline-none focus:border-sakura-deep transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border-2 border-sakura-deep/50 bg-sakura/25 px-3.5 py-2.5 text-xs font-medium text-ink"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-sakura-deep mt-0.5" />
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-walnut px-6 py-3 font-display text-base font-bold text-ink shadow-btn-lg active:translate-y-0.5 active:shadow-btn-pressed transition disabled:opacity-60 cursor-pointer ${
                tab === "signin" ? "bg-sakura hover:bg-sakura/90" : "bg-matcha hover:bg-matcha/90"
              }`}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : tab === "signin" ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? tab === "signin"
                    ? "Signing in..."
                    : "Creating account..."
                  : tab === "signin"
                    ? "Sign In & Open Café"
                    : "Create Café Account"}
              </span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
