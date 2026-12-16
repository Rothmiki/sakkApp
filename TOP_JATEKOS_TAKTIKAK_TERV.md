# Top Játékosok Meccseiből Generált Taktikai Feladványok — Architektúra & Megvalósítási Terv

> **Cél:** Egy automatizált, Stockfish 19-alapú bányászati pipeline (és interaktív UI modul a SakkMűhelyen belül), amely valódi nagymesteri játszmákból (Magnus Carlsen, Hikaru Nakamura, Alireza Firouzja, Gukesh, Kasparov, Tal, Fischer, Titled Tuesday / World Cup / Tata Steel) kiszűri az **egyértelmű, kényszerítő, több lépéses taktikai kombinációkat**, motívumokra és Elo-szintre címkézi őket, majd játszható „Játssz úgy, mint egy Nagymester” feladványbankká alakítja.

---

## 1. Miért jobb ez a sima random Lichess puzzle-öknél?

1. **Valódi mester-esztétika és motiváció:** Más érzés egy névtelen 1400-as online meccsből származó elnézett bábut leütni, mint ugyanazt a motívumot **Magnus Carlsen 2024-es Tata Steel játszmájában** vagy **Mihail Tal egy királytámadásában** megtalálni.
2. **Kontextus & Megnyitás-kapcsolat:** Minden feladványhoz tartozik a valódi játékosnév, torna, évszám, ECO-kód és megnyitás — így közvetlenül a 47 Mesterkurzushoz is beköthető (*„Caro-Kann nagymesteri taktikák”*).
3. **Kiváló minőségű, „tiszta” állások:** A nagymesteri játszmákban a tisztek koordináltak, nincsenek kaotikus amatőr baki-halmok — a kiszűrt kombinációk valódi sakk-elveket tanítanak (túlterhelés, elterelés, csendes lépés, minőségáldozat, összjáték).

---

## 2. Adatforrások & Jogi biztonság

> **Jogi szempont:** Maga a sakklépéssorozat (PGN lépések, játékosnevek, torna, évszám) tényszerű sportadat, nem áll szerzői jogi védelem alatt (ellentétben egy sakk-könyv saját szöveges kommentárjaival!). Ezért a kommentárokat és motívum-magyarázatokat **saját rendszerünk generálja Stockfish PV + sablonlogika alapján**.

| Forrás | Hozzáférés | Tartalom | Előny |
|---|---|---|---|
| **Chess.com Public API (Titled Players)** | `GET /pub/titled/GM` + `/games/archives` (ingyenes) | Nakamura, Firouzja, Naroditsky, Bortnyk, Carlsen Titled Tuesday & Rapid/Blitz játszmái | Friss, heti szinten automatikusan frissíthető, élő modern megnyitások |
| **Lichess Masters / Titled Arena PGN** | Publikus API / havi PGN dump (CC0) | 2500+ FIDE klasszikus + Titled Arena | Rendkívül tiszta, ECO-címkézett, 100% szabad licenc |
| **TWIC (The Week in Chess) / PGN Mentor** | Publikus klasszikus PGN archívumok | Kasparov, Tal, Fischer, Karpov, Capablanca, Alekhine klasszikusai | Ikonikus történelmi kombinációk (áldozatok, mattkombinációk) |

---

## 3. A Stockfish 19 „Egyértelmű Taktika” Szűrőalgoritmus (A rendszer lelke)

A legnagyobb kihívás: egy meccs 80 fél-lépéséből kiszűrni azt az **1–2 valódi taktikai csúcspontot**, ahol **CSAK EGY** nyerő lépés létezik (nincs 3 másik ugyanolyan nyerő lépés, ami frusztrálóvá tenné a feladványt!).

### 1. lépcső — Gyors előszűrés (PGN-szint, Stockfish nélkül vagy alacsony mélységen)
- Csak standard sakk, min. 14 fél-lépés (kizárjuk a rövid remiket és időzavaros egylépéses elnézéseket).
- Gyors `depth 10` szkennelés minden álláson (vagy előzetes eval-ugrás detektálás):
  - **Kanditátus állás #1 (Megjátszott mestertaktika):** Az előző lépés után az eval hirtelen a lépő fél javára billen (ellenfél bakizott), ÉS a top játékos meg is találta a nyerő kombinációt.
  - **Kanditátus állás #2 (Elpuskázott mestertaktika — „Találd meg, amit Carlsen sem vett észre!”):** A mester kihagyta a nyerő taktikát, Stockfish viszont kiszúrta! (Külön izgalmas játékmód!)

### 2. lépcső — Szigorú Egyediség-ellenőrzés (`MultiPV = 2`, `depth = 18–20`)
Egy állás **CSAK AKKOR** válhat feladvánnyá, ha a lépő fél minden egyes lépésénél teljesülnek az alábbiak:

1. **Ne legyen már előre nyert az állás** (az 1. jelölt előtti második legjobb lépés ne legyen már `+4.5` fölött):
   - A 2. legjobb lépés értékelése `eval_2 <= +120 cp` (vagy ha a legjobb lépés matt, a 2. ne legyen kényszerített matt).
2. **Brutális rés az 1. és a 2. legjobb lépés között (Uniqueness Gap):**
   - Ha a legjobb lépés matt: `mate_1 > 0` és a 2. lépés nem matt (vagy legalább 4 lépéssel lassabb / `eval_2 < +250 cp`).
   - Ha anyagi/pozíciós nyerés: `eval_1 >= +220 cp` ÉS `eval_1 - eval_2 >= 200 cp` (vagy nyerési esély különbség `winPct(eval_1) - winPct(eval_2) >= 22%`).
3. **Kényszerített lánc kibontása (Multi-move PV verifikáció):**
   - A feladvány a **setup lépéssel** indul (az ellenfél hibás lépése, ami a táblán lejátszódik — pontosan úgy, ahogy a Lichess/Chess.com puzzle-ök működnek!).
   - A játékos lép (`ply 1`), majd Stockfish az **ellenfél legerősebb védekezését** lépi (`ply 2`).
   - A lánc addig folytatódik (`ply 3`, `ply 5`, ... max 7–9 fél-lépés), amíg:
     - mattal ér véget, VAGY
     - a játékos stabil anyagi előnyt realizált (pl. +2.5 felett), ÉS a következő lépésnél megszűnik a szigorú egyediség (`gap < 150 cp`), azaz több út is simán nyer.
4. **Kizárási szabályok (Anti-Garbage Filter):**
   - Nem lehet triviális „ingyen visszaütés” az 1. lépésben, hacsak nem mélyebb 2–3 lépéses kombináció indítja (pl. `QxQ` visszaütés elutasítva, ha az egyetlen értelmes lépés egy sima csere).
   - A feladvány első játékos-lépése nem lehet egyetlen legális lépés (`legalMoves.length >= 4`).

---

## 4. Automatikus Motívum-címkéző & Elo-kalibrátor

### A. Determinisztikus Motívum-felismerő (`chess.js` + PV elemzés)
Minden kiszűrt feladványra egy TypeScript elemző automatikusan kiosztja a címkéket:
- **`mateIn1` / `mateIn2` / `mateIn3` / `backRankMate` / `smotheredMate`**: végső állás matt, király 1/8. soron gyalogok mögött, huszármatt stb.
- **`sacrifice` / `exchangeSacrifice` / `queenSacrifice`**: a megoldás során a játékos magasabb értékű bábut ad olyan mezőre, ahol leütik, de a PV végére nyer.
- **`fork`**: a lépő bábu egyszerre 2+ védtelen vagy magasabb értékű ellenséges tisztet (vagy királyt + tisztet) támad.
- **`pin` / `skewer`**: csúszóbábu (futó/bástya/vezér) vonalában két ellenséges tiszt/király esik egy vonalra.
- **`discoveredAttack` / `doubleCheck`**: az elmozduló bábu mögötti saját tiszt sakkot/támadást nyit meg.
- **`deflection` / `overloadedPiece`**: az ellenfél védőtisztjét elcsalogatja egy kulcsmezőről/mattmezőről.
- **`quietMove`**: a nyerő lépés nem ütés és nem sakk, mégis megállíthatatlan fenyegetést teremt (1800+ szint aranya!).
- **`endgame` / `promotion` / `zugzwang`**: kevés tiszt, gyalogátváltozás.

### B. Kezdeti Elo-becslő képlet (később valós felhasználói megoldások alapján finomítva)
```
baseElo = 900
  + (playerMovesCount - 1) * 240     // 1 lépéses ~900, 2 lépéses ~1140, 3 lépéses ~1380+
  + (hasQuietMove ? 280 : 0)         // csendes lépések nehezek
  + (hasSacrifice ? 180 : 0)         // áldozat-felismerés bónusz
  + (firstMoveIsNotCheckOrCapture ? 200 : 0)
  - (isMateIn1 ? 250 : 0)
```
Később, ha több felhasználó megoldja, a Glicko-2 / Elo-frissítés automatikusan beállítja a feladvány valódi nehézségét.

---

## 5. Adatbázis & Pipeline Architektúra (Next.js + Turso + Offline Worker)

### Adatbázis tábla (`master_tactics_puzzles`)
```sql
CREATE TABLE IF NOT EXISTS master_tactics_puzzles (
  id TEXT PRIMARY KEY,
  white_player TEXT NOT NULL,
  black_player TEXT NOT NULL,
  white_elo INTEGER NOT NULL,
  black_elo INTEGER NOT NULL,
  event TEXT NOT NULL,
  year INTEGER NOT NULL,
  eco_code TEXT NOT NULL,
  opening_name TEXT NOT NULL,
  course_slug TEXT,               -- automatikusan bekötve a 47 Mesterkurzushoz!
  fen TEXT NOT NULL,              -- állás a setup lépés ELŐTT
  moves_uci TEXT NOT NULL,        -- setup + teljes kényszerítő megoldás PV
  themes TEXT NOT NULL,           -- JSON vagy space-separated motívumok
  estimated_elo INTEGER NOT NULL,
  played_by_master INTEGER NOT NULL DEFAULT 1, -- 1 = megjátszotta, 0 = elpuskázta!
  hero_player TEXT NOT NULL,      -- akinek a szemszögéből megoldod (pl. "Magnus Carlsen")
  source_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
```

### Futtatási mód (Miért NEM böngészőben/Vercelen fut a bányászat?)
A `depth 18–20 MultiPV=2` elemzés CPU-igényes, ezért a pipeline **offline / időzített batch scriptként** fut (Node.js + natív Stockfish 17/19 bináris vagy GitHub Actions heti cron!):
1. **`scripts/mine-master-puzzles.mjs`**:
   - Letölti a kiválasztott GM-ek legfrissebb Titled Tuesday / Lichess Masters PGN-jeit.
   - Natív több szálas Stockfish-sel (8–16 szál, ~20x gyorsabb mint a böngészős WASM!) végigszkenneli őket.
   - Kiszűri a 100%-ban egyedi, legális feladványokat, címkézi őket, és kiírja `src/data/puzzles/master-puzzles.json`-ba (vagy közvetlenül feltölti a Turso adatbázisba).
2. **Heti frissítés (opcionális GitHub Action):** Minden szerdán (a keddi Titled Tuesday után!) automatikusan kibányász 30–50 vadonatúj nagymesteri feladványt a legfrissebb meccsekből!

---

## 6. Felhasználói élmény (UI a SakkMűhelyben)

### 1. Új fül a Taktika Dózsóban (`/tactics` → **„Nagymesteri Taktikák”**)
- **Szűrők:**
  - Játékos szerint: *Magnus Carlsen*, *Hikaru Nakamura*, *Mihail Tal*, *Garry Kasparov*, *Bobby Fischer*, *Alireza Firouzja*, *Gukesh*
  - Mód szerint: **„Játssz úgy, mint a Nagymester”** (megjátszott kombinációk) vs. **„Légy okosabb a Nagymesternél!”** (kihagyott taktikák!)
  - Elo-sáv és Motívum szerint (`600–1200`, `1200–1600`, `1600–2000`, `2000+`)
- **Meccs-kártya a tábla mellett:**
  - Megoldás előtt elrejtve a kimenetel, de látható a hangulat: *„Magnus Carlsen (2830) vs. Alireza Firouzja (2760) • Tata Steel 2024 • Világos lép”*.
  - Megoldás után megjelenik a **teljes Stockfish PV lejátszó**, az adott megnyitás Mesterkurzus linkje, és ha *„Kihagyott taktika”* volt, megmutatja, mit lépett helyette a nagymester a valódi játszmában!

### 2. Bekötés a 47 Mesterkurzusba
- A `/openings/[slug]` **Nyitás-taktikák** fülén külön **„Nagymesteri kiemelt kombinációk”** szekció jelenne meg az adott nyitás ECO-kódjához kötve.

---

## 7. Ajánlott megvalósítási ütemterv (3 fázis)

| Fázis | Feladat | Időigény | Eredmény |
|---|---|---|---|
| **1. Fázis (MVP)** | `scripts/mine-master-puzzles.mjs` megírása + 150–250 verifikált feladvány kibányászása Chess.com Titled GM-ekből (Nakamura, Firouzja, Carlsen, Naroditsky) + klasszikus Tal/Kasparov/Fischer PGN-ekből | 1 munkamenet | `master-puzzles.json` (100% `chess.js` & Stockfish verifikált) |
| **2. Fázis (UI & API)** | `/api/puzzles/masters` endpoint + új **„Nagymesteri”** fül a `/tactics` oldalon (játékos-szűrő, „Megjátszott” vs „Kihagyott” mód, meccs-kártya) | 1 munkamenet | Teljes interaktív élmény a SakkMűhelyben |
| **3. Fázis (Automatizálás)** | Heti GitHub Actions cron a friss Titled Tuesday meccsek automatikus bányászatára + közvetlen Turso DB feltöltés | Fél munkamenet | Önműködően bővülő, örökké friss taktikai bank |
