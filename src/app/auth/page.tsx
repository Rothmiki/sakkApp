"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/components/layout/AppShell";
import { MiniBoard } from "@/components/chess/MiniBoard";

export default function AuthPage() {
  const router = useRouter();
  const { t, locale, refreshProfile } = useAppContext();

  const [tab, setTab] = useState<"login" | "register">("register");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [currentElo, setCurrentElo] = useState(600);
  const [chesscomUsername, setChesscomUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      router.push("/");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-8 grid max-w-4xl grid-cols-1 overflow-hidden rounded-[6px] border border-[var(--line)] bg-[var(--surface)] md:grid-cols-12">
      {/* Left Editorial Plate */}
      <div className="flex flex-col justify-between border-b border-[var(--line)] bg-[var(--surface-2)] p-8 md:col-span-5 md:border-r md:border-b-0">
        <div>
          <div className="font-mono text-xs font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
            {t.brand} • {t.brandSub}
          </div>
          <h1 className="font-editorial mt-3 text-3xl font-semibold leading-tight text-[var(--ink)]">
            {tab === "login" ? t.auth.titleSignIn : t.auth.titleRegister}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">{t.auth.subtitle}</p>
        </div>

        <div className="mt-8 max-w-[200px]">
          <MiniBoard moves={["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "g6"]} orientation="black" />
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
            </label>
            <input
              type="password"
              required
              minLength={tab === "register" ? 8 : 1}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {tab === "register" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                  {t.auth.startingElo}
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
                  placeholder="pl. miki_chess"
                  className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-[4px] border border-[var(--crimson)] bg-[var(--crimson-soft)] px-3 py-2 text-sm font-semibold text-[var(--crimson)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[4px] bg-[var(--accent)] py-3 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {loading
              ? t.common.loading
              : tab === "login"
              ? t.auth.submitSignIn
              : t.auth.submitRegister}
          </button>
        </form>
      </div>
    </div>
  );
}
