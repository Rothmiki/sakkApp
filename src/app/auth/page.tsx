"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";
import { MiniBoard } from "@/components/chess/MiniBoard";

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/auth")) {
    return "/";
  }
  return raw;
}

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, locale, profile, refreshProfile } = useAppContext();

  const initialMode = searchParams.get("mode") === "login" ? "login" : "register";
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const [tab, setTab] = useState<"login" | "register">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [currentElo, setCurrentElo] = useState(600);
  const [chesscomUsername, setChesscomUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const m = searchParams.get("mode");
    if (m === "login" || m === "register") {
      setTab(m);
    }
  }, [searchParams]);

  useEffect(() => {
    if (profile?.isAuthenticated) {
      router.replace(nextPath);
    }
  }, [profile?.isAuthenticated, nextPath, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { identifier, password }
          : { email, username, password, currentElo, chesscomUsername, locale };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      await refreshProfile();
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-6 max-w-4xl space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {locale === "hu" ? "Vissza a főoldalra" : "Back to home"}
      </Link>

      <div className="grid grid-cols-1 overflow-hidden rounded-[6px] border border-[var(--line)] bg-[var(--surface)] md:grid-cols-12">
        {/* Left Editorial Plate */}
        <div className="flex flex-col justify-between border-b border-[var(--line)] bg-[var(--surface-2)] p-8 md:col-span-5 md:border-r md:border-b-0">
          <div>
            <div className="font-mono text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
              {t.brand} • {t.brandSub}
            </div>
            <h1 className="font-editorial mt-3 text-3xl font-semibold leading-tight text-[var(--ink)] [text-wrap:balance]">
              {tab === "login" ? t.auth.titleSignIn : t.auth.titleRegister}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] [text-wrap:pretty]">
              {t.auth.subtitle}
            </p>
            {nextPath !== "/" && (
              <div className="mt-4 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 font-mono text-[11px] text-[var(--brass)]">
                {locale === "hu"
                  ? `Belépés után ide viszünk: ${nextPath}`
                  : `After sign-in you'll open: ${nextPath}`}
              </div>
            )}
          </div>

          <div className="mt-8 max-w-[200px]">
            <MiniBoard
              moves={["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "g6"]}
              orientation="black"
            />
            <p className="mt-2 font-mono text-[11px] text-[var(--ink-faint)]">
              B35 • Sicilian Accelerated Dragon
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="p-8 md:col-span-7">
          <div className="mb-6 flex border-b border-[var(--line)]">
            {(["register", "login"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTab(m);
                  setError("");
                }}
                className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
                  tab === m
                    ? "border-[var(--accent)] text-[var(--ink)]"
                    : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {m === "register" ? t.auth.tabRegister : t.auth.tabSignIn}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "login" ? (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                  {t.auth.emailOrUser}
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                    {t.auth.email}
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                    {t.auth.username}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={32}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.auth.password}
                {tab === "register" && (
                  <span className="ml-1.5 font-mono text-[10px] font-normal text-[var(--ink-faint)]">
                    ({locale === "hu" ? "min. 8 karakter" : "min 8 chars"})
                  </span>
                )}
              </label>
              <input
                type="password"
                required
                minLength={tab === "register" ? 8 : 1}
                maxLength={128}
                autoComplete={tab === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {tab === "register" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                    {t.dashboard.currentRating}
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={3000}
                    value={currentElo}
                    onChange={(e) => setCurrentElo(Number(e.target.value))}
                    className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                    {t.auth.chesscomOptional}
                  </label>
                  <input
                    type="text"
                    value={chesscomUsername}
                    onChange={(e) => setChesscomUsername(e.target.value)}
                    placeholder="pl. GothamChess"
                    className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-[4px] border border-[var(--crimson)] bg-[var(--crimson-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--crimson)]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-[4px] bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {loading
                ? "..."
                : tab === "login"
                ? t.auth.submitSignIn
                : t.auth.submitRegister}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto my-20 max-w-md text-center font-mono text-xs text-[var(--ink-muted)]">
          ...
        </div>
      }
    >
      <AuthPageInner />
    </Suspense>
  );
}
