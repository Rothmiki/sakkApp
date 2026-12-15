import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/lib/auth";

const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "SakkMűhely / ChessAtelier — 600 → 2000+ Chess Study Platform",
  description:
    "Editorial chess training workbench: 45 complete 12-pillar masterclasses (600–2000+ Elo), 2,081 verified Lichess tactics, 90 model games, Stockfish 19 WASM analysis, and Chess.com Game Review.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialProfile = await getCurrentUser();

  return (
    <html
      lang={initialProfile.locale === "en" ? "en" : "hu"}
      data-theme={initialProfile.ui_theme === "light" ? "light" : "dark"}
      className={`${newsreader.variable} ${jakarta.variable} ${plexMono.variable}`}
    >
      <body className="font-sans antialiased">
        <AppShell initialProfile={initialProfile}>{children}</AppShell>
      </body>
    </html>
  );
}
