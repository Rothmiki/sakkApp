"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, Shield, Trash2, UserPlus } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";

interface AdminUserRow {
  id: string;
  email: string;
  username: string;
  role: "user" | "admin";
  chesscom_username: string;
  current_elo: number;
  target_elo: number;
  xp: number;
  streak_days: number;
  tactics_rating: number;
  locale: string;
  created_at: string;
}

interface AdminStats {
  storageMode: string;
  totalUsers: number;
  activeSessions: number;
  fsrsCards: number;
  syncedGames: number;
  puzzleAttempts: number;
  totalCourses: number;
  goldenCourses: number;
  openingPuzzlesCount: number;
}

export default function AdminPage() {
  const { profile, locale } = useAppContext();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Create user form
  const [newEmail, setNewEmail] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Forbidden");
        return;
      }
      const d = await res.json();
      setUsers(d.users || []);
      setStats(d.stats || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile?.role === "admin") {
      loadData();
    } else if (profile) {
      setLoading(false);
    }
  }, [profile, loadData]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newEmail,
        username: newUsername,
        password: newPassword,
        role: newRole,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed");
      return;
    }
    setNewEmail("");
    setNewUsername("");
    setNewPassword("");
    setNotice(locale === "hu" ? "Új fiók sikeresen létrehozva." : "Account created.");
    loadData();
  };

  const toggleRole = async (u: AdminUserRow) => {
    setNotice("");
    setError("");
    const nextRole = u.role === "admin" ? "user" : "admin";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, role: nextRole }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed");
      return;
    }
    setNotice(
      locale === "hu"
        ? `${u.username} új szerepköre: ${nextRole.toUpperCase()}`
        : `${u.username} role updated to ${nextRole.toUpperCase()}`
    );
    loadData();
  };

  const resetUserPassword = async (u: AdminUserRow) => {
    const pw = window.prompt(
      locale === "hu"
        ? `Új jelszó beállítása (${u.username}, min. 6 karakter):`
        : `Set new password for ${u.username} (min. 6 chars):`
    );
    if (!pw || pw.length < 6) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, newPassword: pw }),
    });
    if (res.ok) {
      setNotice(
        locale === "hu"
          ? `${u.username} jelszava sikeresen frissítve.`
          : `Password updated for ${u.username}.`
      );
    }
  };

  const deleteUser = async (u: AdminUserRow) => {
    const ok = window.confirm(
      locale === "hu"
        ? `Biztosan törlöd a fiókot és minden adatát? (${u.username} / ${u.email})`
        : `Permanently delete ${u.username} (${u.email}) and all data?`
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(u.id)}`, {
      method: "DELETE",
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed");
      return;
    }
    setNotice(locale === "hu" ? `${u.username} törölve.` : `${u.username} deleted.`);
    loadData();
  };

  if (!loading && (!profile?.isAuthenticated || profile.role !== "admin")) {
    return (
      <div className="mx-auto my-12 max-w-lg panel p-8 text-center">
        <Shield className="mx-auto h-8 w-8 text-[var(--crimson)]" />
        <h1 className="font-editorial mt-3 text-2xl font-semibold text-[var(--ink)]">
          {locale === "hu" ? "Admin jogosultság szükséges" : "Admin Access Required"}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          {locale === "hu"
            ? "Jelentkezz be admin fiókkal a vezérlőpult eléréséhez."
            : "Sign in with an administrator account to access this console."}
        </p>
        <Link
          href="/auth"
          className="mt-5 inline-block rounded-[4px] bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-ink)]"
        >
          {locale === "hu" ? "Bejelentkezés →" : "Sign In →"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <div className="font-mono text-xs font-bold tracking-wider text-[var(--brass)] uppercase">
            ADMIN CONSOLE • {stats?.storageMode?.toUpperCase() ?? "..."}
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)]">
            {locale === "hu" ? "Rendszer & Felhasználó-kezelő" : "System & User Administration"}
          </h1>
        </div>
        <Link
          href="/account"
          className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
        >
          ← {locale === "hu" ? "Fiókbeállítások" : "Account Settings"}
        </Link>
      </div>

      {/* Swiss Hairline System Stats */}
      {stats && (
        <div className="grid grid-cols-2 divide-x divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--surface)] font-mono sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
          {[
            { label: locale === "hu" ? "Fiókok" : "Accounts", val: stats.totalUsers },
            { label: locale === "hu" ? "Aktív session" : "Sessions", val: stats.activeSessions },
            { label: locale === "hu" ? "FSRS kártyák" : "FSRS Cards", val: stats.fsrsCards },
            { label: locale === "hu" ? "Chess.com parti" : "Synced Games", val: stats.syncedGames },
            {
              label: locale === "hu" ? "12-Pillér kurzus" : "12-Pillar",
              val: `${stats.goldenCourses}/${stats.totalCourses}`,
            },
            {
              label: locale === "hu" ? "Nyitás-taktika" : "Opening Puzzles",
              val: stats.openingPuzzlesCount,
            },
          ].map((m) => (
            <div key={m.label} className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)] uppercase">{m.label}</div>
              <div className="mt-1 text-2xl font-bold text-[var(--ink)]">{m.val}</div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-[4px] border border-[var(--crimson)] bg-[var(--crimson-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--crimson)]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-[4px] border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent)]">
          {notice}
        </div>
      )}

      {/* User Directory Table */}
      <div className="panel overflow-hidden">
        <div className="border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
          {locale === "hu" ? `Regisztrált fiókok (${users.length})` : `Registered Accounts (${users.length})`}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--bg)] font-mono text-[11px] text-[var(--ink-muted)] uppercase">
              <tr>
                <th className="px-4 py-2.5">{locale === "hu" ? "Felhasználó" : "User"}</th>
                <th className="px-4 py-2.5">{locale === "hu" ? "Szerepkör" : "Role"}</th>
                <th className="px-4 py-2.5">Élő / Taktika</th>
                <th className="px-4 py-2.5">XP</th>
                <th className="px-4 py-2.5 text-right">{locale === "hu" ? "Műveletek" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--surface-2)]/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">{u.username}</div>
                    <div className="font-mono text-xs text-[var(--ink-muted)]">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                        u.role === "admin"
                          ? "border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]"
                          : "border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--ink)]">
                    {u.current_elo} / {u.tactics_rating}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[var(--accent)]">
                    {u.xp} XP
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {u.id !== profile?.id && (
                        <button
                          type="button"
                          onClick={() => toggleRole(u)}
                          className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brass)]"
                        >
                          {u.role === "admin"
                            ? locale === "hu"
                              ? "Legyen user"
                              : "Demote"
                            : locale === "hu"
                            ? "Legyen admin"
                            : "Make Admin"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resetUserPassword(u)}
                        title={locale === "hu" ? "Jelszó visszaállítása" : "Reset password"}
                        className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                      </button>
                      {u.id !== profile?.id && (
                        <button
                          type="button"
                          onClick={() => deleteUser(u)}
                          title={locale === "hu" ? "Fiók törlése" : "Delete account"}
                          className="rounded-[4px] border border-[var(--crimson)]/40 bg-[var(--crimson-soft)] p-1.5 text-[var(--crimson)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create New User / Admin Form */}
      <form onSubmit={handleCreateUser} className="panel space-y-4 p-5">
        <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
          <UserPlus className="h-4 w-4 text-[var(--accent)]" />
          {locale === "hu" ? "Új felhasználó vagy admin létrehozása" : "Create New User or Admin"}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="email"
            required
            placeholder="email@domain.hu"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
          />
          <input
            type="text"
            required
            placeholder={locale === "hu" ? "Felhasználónév" : "Username"}
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
          />
          <input
            type="password"
            required
            minLength={8}
            maxLength={128}
            placeholder={locale === "hu" ? "Jelszó (min. 8)" : "Password (min 8)"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]"
          >
            <option value="user">USER</option>
            <option value="admin">ADMIN</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-[4px] bg-[var(--accent)] px-5 py-2 text-xs font-bold text-[var(--accent-ink)]"
        >
          {locale === "hu" ? "Fiók létrehozása" : "Create Account"}
        </button>
      </form>
    </div>
  );
}
