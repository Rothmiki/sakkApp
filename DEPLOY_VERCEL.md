# Vercel Élesítés (Deployment Guide)

A **SakkMűhely / ChessAtelier** 100%-ban készen áll a Vercel élesítésre (Next.js 15 App Router, Frankfurt `fra1` régió, Stockfish 19 WASM böngészőben futva, és automatikus Turso felhős SQLite támogatás).

## 1. GitHub repó feltöltése
```powershell
cd d:\webfejlesztes\sakk
git add .
git commit -m "Initial SakkMuhely release"
git branch -M main
git remote add origin https://github.com/<felhasznaloneved>/<repo-neve>.git
git push -u origin main
```

## 2. Ingyenes Turso felhős adatbázis (hogy a fiókok és haladás állandóan megmaradjanak!)
1. Regisztrálj ingyenesen a [https://turso.tech](https://turso.tech) oldalon.
2. Hozz létre egy új adatbázist (pl. `sakkmuhely`, régió: Frankfurt / EU).
3. Másold ki a **Database URL**-t (`libsql://...`) és generálj egy **Auth Token**-t.

## 3. Vercel Import & Environment Variables
1. Nyisd meg a [https://vercel.com/new](https://vercel.com/new) oldalt és importáld a GitHub repódat.
2. Az **Environment Variables** résznél add hozzá ezt a két változót:
   - `TURSO_DATABASE_URL` = `libsql://...`
   - `TURSO_AUTH_TOKEN` = `...`
3. Kattints a **Deploy** gombra — a build automatikusan bemásolja a Stockfish 19 WASM fájlokat (`public/stockfish/`), létrehozza az összes adatbázis-táblát az első kérésnél, és 1 percen belül bárhonnan elérhető lesz HTTPS-en!

> **Tipp:** Ha első körben Turso nélkül deployolsz, az app akkor is hiba nélkül elindul ideiglenes `/tmp` adatbázissal (tesztelésre tökéletes), és bármikor utólag hozzáadhatod a két Turso változót a tartós fiókmentéshez.
