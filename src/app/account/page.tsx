"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Shield } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";

export default function AccountPage() {
  const router = useRouter();
  const { profile, t, locale, setLocale, uiTheme, toggleUiTheme, refreshProfile } = useAppContext();

  const [username, setUsername] = useState("");
  const [chesscom, setChesscom] = useState("");
  const [currentElo, setCurrentElo] = useState(600);
  const [targetElo, setTargetElo] = useState(2000);
  const [savedMsg, setSavedMsg] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  useEffect(() => {
    if (!profile) return;
    setUsername(profile.username);
    setChesscom(profile.chesscom_username);
    setCurrentElo(profile.current_elo);
    setTargetElo(profile.target_elo);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username.trim(),
        chesscom_username: chesscom.trim(),
        current_elo: currentElo,
        target_elo: targetElo,
      }),
    });
    if (res.ok) {
      await refreshProfile();
      setSavedMsg(t.auth.profileSaved);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = await res.json();
    if (!res.ok) {
      setPwErr(d.error || "Hiba a jelszó módosításánál.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwMsg(locale === "hu" ? "Jelszó sikeresen módosítva!" : "Password updated!");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshProfile();
    router.push("/");
    router.refresh();
  };

  const storageText =
    profile?.storageMode === "turso"
      ? t.auth.storageTurso
      : profile?.storageMode === "vercel-temp"
      ? t.auth.storageVercelTemp
      : t.auth.storageLocal;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            {t.auth.accountTitle}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
            <span>
              {profile?.isAuthenticated ? `${profile.username} • ${profile.email}` : "Guest / Local"}
            </span>
            {profile?.role === "admin" && (
              <span className="rounded-[2px] border border-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)] uppercase">
                ADMIN
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3.5 py-2 text-xs font-bold text-[var(--brass)]"
            >
              <Shield className="h-3.5 w-3.5" />
              {locale === "hu" ? "Admin vezérlőpult" : "Admin Console"}
            </Link>
          )}
          {profile?.isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--crimson)] bg-[var(--crimson-soft)] px-4 py-2 text-xs font-bold text-[var(--crimson)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.auth.signOutBtn}
            </button>
          ) : (
            <Link
              href="/auth"
              className="rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
            >
              {t.dashboard.createAccount}
            </Link>
          )}
        </div>
      </div>

      {/* Storage Mode Banner */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
        <span className="font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
          {t.auth.storageLabel}
        </span>
        <span
          className={`font-mono text-xs font-semibold ${
            profile?.storageMode === "vercel-temp"
              ? "text-[var(--brass)]"
              : "text-[var(--accent)]"
          }`}
        >
          {storageText}
        </span>
      </div>

      {/* Profile Settings Form */}
      <form onSubmit={handleSave} className="panel space-y-5 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
              {t.auth.username}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
              Chess.com
            </label>
            <input
              type="text"
              value={chesscom}
              onChange={(e) => setChesscom(e.target.value)}
              placeholder="pl. GothamChess"
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
            <p className="mt-1 font-mono text-[11px] text-[var(--ink-faint)]">
              {locale === "hu"
                ? "A Chess.com elemző és a Statisztika oldal automatikusan erre szűr."
                : "Chess.com Review & Analytics auto-filter to this handle."}
            </p>
          </div>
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
              {t.dashboard.goalRating}
            </label>
            <input
              type="number"
              min={800}
              max={3000}
              value={targetElo}
              onChange={(e) => setTargetElo(Number(e.target.value))}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Language & Theme Controls */}
        <div className="grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-xs font-bold text-[var(--ink-muted)] uppercase">
              Nyelv / Language
            </span>
            <div className="flex gap-2">
              {(
                [
                  { id: "hu", label: "Magyar (HU)" },
                  { id: "en", label: "English (EN)" },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLocale(l.id)}
                  className={`flex-1 rounded-[4px] border py-2 text-xs font-bold ${
                    locale === l.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mb-2 block text-xs font-bold text-[var(--ink-muted)] uppercase">
              Megjelenés / Appearance
            </span>
            <button
              type="button"
              onClick={toggleUiTheme}
              className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] py-2 text-xs font-bold text-[var(--ink)]"
            >
              {uiTheme === "dark" ? t.theme.dark : t.theme.light} →{" "}
              {uiTheme === "dark" ? t.theme.light : t.theme.dark}
            </button>
          </div>
        </div>

        {savedMsg && <p className="text-sm font-semibold text-[var(--accent)]">{savedMsg}</p>}

        <button
          type="submit"
          className="rounded-[4px] bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
        >
          {t.common.save}
        </button>
      </form>

      {/* Change Password Form */}
      {profile?.isAuthenticated && (
        <form onSubmit={handlePasswordChange} className="panel space-y-4 p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
            <KeyRound className="h-4 w-4 text-[var(--brass)]" />
            {locale === "hu" ? "Jelszó módosítása" : "Change Password"}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {locale === "hu" ? "Jelenlegi jelszó" : "Current Password"}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {locale === "hu" ? "Új jelszó (min. 8)" : "New Password (min 8)"}
              </label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
          {pwErr && <p className="text-sm font-semibold text-[var(--crimson)]">{pwErr}</p>}
          {pwMsg && <p className="text-sm font-semibold text-[var(--accent)]">{pwMsg}</p>}
          <button
            type="submit"
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            {locale === "hu" ? "Jelszó frissítése" : "Update Password"}
          </button>
        </form>
      )}
    </div>
  );
}
