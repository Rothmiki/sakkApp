"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Moon, Shield, Sun, User, Volume2, VolumeX, X } from "lucide-react";
import type { UserProfile } from "@/types/chess";
import { setSoundEnabled } from "@/lib/sound";
import { DICTIONARY, type Locale } from "@/lib/i18n/dictionary";

export type BoardTheme = "emerald" | "brown" | "slate" | "blue";
export type UiTheme = "dark" | "light";

const PUBLIC_PATHS = new Set(["/", "/auth"]);

function isProtectedRoute(pathname: string): boolean {
  return !PUBLIC_PATHS.has(pathname);
}

interface AppContextValue {
  profile: UserProfile | null;
  boardTheme: BoardTheme;
  uiTheme: UiTheme;
  locale: Locale;
  t: (typeof DICTIONARY)[Locale];
  soundOn: boolean;
  setBoardTheme: (theme: BoardTheme) => void;
  toggleUiTheme: () => void;
  setLocale: (loc: Locale) => void;
  toggleSound: () => void;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  profile: null,
  boardTheme: "emerald",
  uiTheme: "dark",
  locale: "hu",
  t: DICTIONARY.hu,
  soundOn: true,
  setBoardTheme: () => {},
  toggleUiTheme: () => {},
  setLocale: () => {},
  toggleSound: () => {},
  refreshProfile: async () => {},
});

export function useAppContext() {
  return useContext(AppContext);
}

/** Custom geometric Knight emblem — handcrafted, not a stock Lucide sparkle! */
function KnightEmblem() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M5 20h14v-2H5v2zm1.5-3.5h11l-.8-3.8c-.4-2 .4-4.2 1.8-5.7-.9-.3-1.9-.2-2.7.2-.4-1.3-1.3-2.4-2.6-3L12.5 3 11 4.4c-2.5.4-4.7 2.2-5.5 4.8L5 10.6l2.3.8 1.9-1.2c.6.8.5 1.9-.2 2.7l-2.5 3.6z" />
    </svg>
  );
}

export function AppShell({
  children,
  initialProfile,
}: {
  children: React.ReactNode;
  initialProfile: UserProfile;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [boardTheme, setBoardThemeState] = useState<BoardTheme>(
    (initialProfile.board_theme as BoardTheme) || "emerald"
  );
  const [uiTheme, setUiThemeState] = useState<UiTheme>(
    initialProfile.ui_theme === "light" ? "light" : "dark"
  );
  const [locale, setLocaleState] = useState<Locale>(
    initialProfile.locale === "en" ? "en" : "hu"
  );
  const [soundOn, setSoundOn] = useState(Boolean(initialProfile.sound_enabled));
  const [mobileOpen, setMobileOpen] = useState(false);

  const applyTheme = (theme: UiTheme) => {
    setUiThemeState(theme);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
  };

  const readGuestPrefs = () => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem("sakkmuhely_guest_prefs");
      return raw
        ? (JSON.parse(raw) as {
            boardTheme?: BoardTheme;
            uiTheme?: UiTheme;
            locale?: Locale;
            soundOn?: boolean;
          })
        : null;
    } catch {
      return null;
    }
  };

  const saveGuestPref = (
    patch: Partial<{ boardTheme: BoardTheme; uiTheme: UiTheme; locale: Locale; soundOn: boolean }>
  ) => {
    if (typeof window === "undefined") return;
    try {
      const prev = readGuestPrefs() ?? {};
      window.localStorage.setItem("sakkmuhely_guest_prefs", JSON.stringify({ ...prev, ...patch }));
    } catch {
      // ignore storage quota / private mode
    }
  };

  const syncProfileState = (data: UserProfile) => {
    setProfile(data);
    const gp = !data.isAuthenticated ? readGuestPrefs() : null;
    const resolvedBoard = gp?.boardTheme ?? ((data.board_theme as BoardTheme) || "emerald");
    const resolvedUi: UiTheme = gp?.uiTheme ?? (data.ui_theme === "light" ? "light" : "dark");
    const resolvedLocale: Locale = gp?.locale ?? (data.locale === "en" ? "en" : "hu");
    const resolvedSound = gp?.soundOn ?? Boolean(data.sound_enabled);

    setBoardThemeState(resolvedBoard);
    applyTheme(resolvedUi);
    setLocaleState(resolvedLocale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = resolvedLocale;
    }
    setSoundOn(resolvedSound);
    setSoundEnabled(resolvedSound);
  };

  const refreshProfile = async () => {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as UserProfile;
        syncProfileState(data);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    syncProfileState(initialProfile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProfile.id, initialProfile.isAuthenticated]);

  // Client-side defense-in-depth auth gate (handles expired/revoked cookies)
  const blockedByAuthGate = !profile.isAuthenticated && isProtectedRoute(pathname);

  useEffect(() => {
    if (blockedByAuthGate) {
      router.replace(`/auth?mode=login&next=${encodeURIComponent(pathname)}`);
    }
  }, [blockedByAuthGate, pathname, router]);

  const setBoardTheme = async (theme: BoardTheme) => {
    setBoardThemeState(theme);
    if (!profile.isAuthenticated) {
      saveGuestPref({ boardTheme: theme });
      return;
    }
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ board_theme: theme }),
    }).catch(() => {});
  };

  const toggleUiTheme = async () => {
    const next: UiTheme = uiTheme === "dark" ? "light" : "dark";
    applyTheme(next);
    if (!profile.isAuthenticated) {
      saveGuestPref({ uiTheme: next });
      return;
    }
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ui_theme: next }),
    }).catch(() => {});
  };

  const setLocale = async (loc: Locale) => {
    setLocaleState(loc);
    if (typeof document !== "undefined") {
      document.documentElement.lang = loc;
    }
    if (!profile.isAuthenticated) {
      saveGuestPref({ locale: loc });
      return;
    }
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: loc }),
    }).catch(() => {});
  };

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (!profile.isAuthenticated) {
      saveGuestPref({ soundOn: next });
      return;
    }
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sound_enabled: next ? 1 : 0 }),
    }).catch(() => {});
  };

  const t = DICTIONARY[locale];
  const isAuthed = profile.isAuthenticated;

  const navItems = [
    { href: "/", label: t.nav.dashboard },
    { href: "/openings", label: t.nav.masterclasses },
    { href: "/tactics", label: t.nav.tactics },
    { href: "/chesscom", label: t.nav.chesscom },
    { href: "/stats", label: t.nav.stats },
    { href: "/vision", label: t.nav.vision },
    { href: "/play", label: t.nav.bots },
    { href: "/analysis", label: t.nav.analysis },
  ];

  const publicNavItems = [
    { href: "/#modszer", label: locale === "hu" ? "Módszer" : "Method" },
    { href: "/#kurikulum", label: locale === "hu" ? "Kurikulum" : "Curriculum" },
    { href: "/#gyik", label: locale === "hu" ? "GYIK" : "FAQ" },
  ];

  return (
    <AppContext.Provider
      value={{
        profile,
        boardTheme,
        uiTheme,
        locale,
        t,
        soundOn,
        setBoardTheme,
        toggleUiTheme,
        setLocale,
        toggleSound,
        refreshProfile,
      }}
    >
      <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--ink)]">
        {/* HANDCRAFTED EDITORIAL MASTHEAD */}
        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]">
          <div className="mx-auto flex h-14 max-w-[1580px] items-center justify-between gap-4 px-4 sm:px-6">
            {/* Brand Left */}
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2.5 text-[var(--ink)]">
                <span className="flex h-7 w-7 items-center justify-center rounded-[3px] bg-[var(--accent)] text-[var(--accent-ink)]">
                  <KnightEmblem />
                </span>
                <span className="font-editorial text-xl font-semibold tracking-tight">
                  {t.brand}
                </span>
              </Link>

              {/* Desktop Horizontal Nav — Authenticated Workbench vs. Public Landing */}
              {isAuthed ? (
                <nav className="hidden items-center gap-1 lg:flex">
                  {navItems.map((item) => {
                    const active =
                      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`relative px-3 py-4 text-sm font-medium transition ${
                          active
                            ? "text-[var(--ink)] after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-[var(--accent)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              ) : (
                <nav className="hidden items-center gap-1 md:flex">
                  {publicNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="px-3 py-4 text-sm font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              {/* Board Swatches (authenticated studio only) */}
              {isAuthed && (
                <div className="hidden items-center gap-1.5 border-r border-[var(--line)] pr-3 xl:flex">
                  {(
                    [
                      { id: "emerald", color: "#739552" },
                      { id: "brown", color: "#b58863" },
                      { id: "slate", color: "#8c8273" },
                      { id: "blue", color: "#5b7b99" },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBoardTheme(b.id)}
                      title={`${t.theme.board}: ${b.id}`}
                      style={{ backgroundColor: b.color }}
                      className={`h-3.5 w-3.5 rounded-[2px] transition ${
                        boardTheme === b.id
                          ? "ring-2 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--surface)]"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Language HU / EN */}
              <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--surface-2)] font-mono text-xs font-bold">
                {(["hu", "en"] as const).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`px-2 py-1 uppercase transition ${
                      locale === loc
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>

              {/* Light / Dark Editorial Theme Toggle */}
              <button
                type="button"
                onClick={toggleUiTheme}
                title={uiTheme === "dark" ? t.theme.light : t.theme.dark}
                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                {uiTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Sound Toggle (authenticated studio only) */}
              {isAuthed && (
                <button
                  type="button"
                  onClick={toggleSound}
                  title={soundOn ? t.theme.soundOn : t.theme.soundOff}
                  className="hidden h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] sm:flex"
                >
                  {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
              )}

              {/* Admin Console shortcut for Admin role */}
              {isAuthed && profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2.5 py-1.5 font-mono text-xs font-bold text-[var(--brass)] transition hover:opacity-90"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}

              {/* Auth Actions */}
              {isAuthed ? (
                <Link
                  href="/account"
                  className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition hover:bg-[var(--surface-3)]"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[96px] truncate">{profile.username}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth?mode=login"
                    className="hidden rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--accent)] sm:inline-flex"
                  >
                    {t.nav.signIn}
                  </Link>
                  <Link
                    href="/auth?mode=register"
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                  >
                    {locale === "hu" ? "Regisztráció" : "Get Started"}
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              {isAuthed && (
                <button
                  type="button"
                  onClick={() => setMobileOpen((o) => !o)}
                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--line)] text-[var(--ink)] lg:hidden"
                  aria-label="Menu"
                >
                  {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Mobile Drawer (authenticated only) */}
          {isAuthed && mobileOpen && (
            <nav className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 lg:hidden">
              <div className="grid grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-[4px] px-3 py-2 text-sm font-medium ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}
        </header>

        {/* Main Content Canvas */}
        <main className="mx-auto w-full max-w-[1580px] flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {blockedByAuthGate ? (
            <div className="mx-auto my-20 max-w-md text-center font-mono text-xs text-[var(--ink-muted)]">
              {locale === "hu"
                ? "Átirányítás a bejelentkezéshez..."
                : "Redirecting to sign in..."}
            </div>
          ) : (
            children
          )}
        </main>

        {/* Subtle Editorial Colophon Footer */}
        <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
          <div className="mx-auto flex max-w-[1580px] flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-[11px] text-[var(--ink-faint)] sm:px-6">
            <span>
              {t.brand} • {t.brandSub}
            </span>
            <span>
              {locale === "hu"
                ? "45 arany mesterkurzus • 2 081 Lichess taktika • Stockfish 19 WASM"
                : "45 Golden masterclasses • 2,081 Lichess tactics • Stockfish 19 WASM"}
            </span>
          </div>
        </footer>
      </div>
    </AppContext.Provider>
  );
}
