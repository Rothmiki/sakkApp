# Vercel Élesítés & Biztonsági Checklist (Deployment Guide)

A **SakkMűhely / ChessAtelier** élesítésre és nyilvános internetes használatra is fel van készítve (Next.js 15 App Router, Frankfurt `fra1` régió, Stockfish 19 WASM böngészőben futva, Turso felhős SQLite, biztonsági HTTP headerek, persistent rate limiting és vendég írásvédelem).

## 1. GitHub repó feltöltése
```powershell
cd d:\webfejlesztes\sakk
git remote add origin https://github.com/<felhasznaloneved>/<repo-neve>.git
git push -u origin main
```

## 2. Ingyenes Turso felhős adatbázis (kötelező a tartós fiókokhoz!)
1. Regisztrálj ingyenesen a [https://turso.tech](https://turso.tech) oldalon.
2. Hozz létre egy új adatbázist (pl. `sakkmuhely`, régió: Frankfurt / EU).
3. Másold ki a **Database URL**-t (`libsql://...`) és generálj egy **Auth Token**-t.

## 3. Vercel Import & Environment Variables
1. Nyisd meg a [https://vercel.com/new](https://vercel.com/new) oldalt és importáld a GitHub repódat.
2. Az **Environment Variables** résznél állítsd be az alábbiakat (**Production**):
   - `TURSO_DATABASE_URL` = `libsql://...`
   - `TURSO_AUTH_TOKEN` = `...`
   - `ADMIN_EMAIL` = `admin@sakkmuhely.hu` *(vagy saját email)*
   - `ADMIN_USERNAME` = `admin`
   - `ADMIN_PASSWORD` = *(legalább 12–16 karakteres, erős egyedi jelszó!)*
3. Kattints a **Deploy** gombra — a build automatikusan bemásolja a Stockfish 19 WASM fájlokat (`public/stockfish/`), létrehozza az összes adatbázis-táblát és az admin fiókot az első kérésnél, és HTTPS-en indul.

## 4. Beépített biztonsági védelmek
- **HTTP Security Headerek:** `Content-Security-Policy` (Stockfish WASM + Worker-kompatibilis), `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `X-Powered-By` kikapcsolva.
- **Hitelesítés & Session-ök:** `scrypt` sózott jelszó-hashelés + `timingSafeEqual`, `httpOnly` + `sameSite=lax` + Vercelen `secure` cookie, adatbázisban csak SHA-256 session-hash tárolva, jelszócsere vagy admin reset esetén minden régi session azonnali érvénytelenítése.
- **Brute-Force & Spam Védelem:** SQLite/Turso-alapú persistent rate limiting `/api/auth/login`, `/api/auth/register`, `/api/auth/password` és `/api/chesscom/sync` végpontokon (`429` + `Retry-After`).
- **Több-felhasználós izoláció:** nyilvános (Vercel/Turso) módban a nem bejelentkezett vendégek nem írhatják felül a közös `guest` rekordot (UI preferenciák böngésző `localStorage`-ban maradnak, a gyakorlás/taktika/látásjáték DB-szennyezés nélkül kipróbálható, a Chess.com szinkron és repertoár-mentés fiókhoz kötött).
- **SSRF & Hibaszivárgás elleni védelem:** szigorú bemeneti validáció (`email`, `username`, `chesscomUsername`, `slug`, `https://api.chess.com/` whitelist), belső hibaüzenetek csak szerveroldali logba kerülnek.
