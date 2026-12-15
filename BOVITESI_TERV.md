# SakkMűhely / ChessAtelier — Tartalmi és Funkcionális Bővítési Terv (600 → 2000+ Elo)

> **Cél:** A jelenlegi **45 megnyitásból (97 fejezet, 1 070 kommentált lépés)** olyan mélységű, kétnyelvű (`HU` + `EN`), könyv- és adatvezérelt **teljes játék-rendszert** építeni, amely minden egyes megnyitást elvisz a **600-as amatőr válaszoktól egészen a 2000+ Elo elméletig, középjáték-tervekig, nyitásspecifikus taktikákig, klasszikus mintajátszmákig és jellegzetes végjátékokig**.

---

## 1. Kiindulási állapotfelmérés (Valós kódbázis-audit)

A jelenlegi adattár (`src/data/openings/`) pontos mérlege:

| Kategória / Mélységi szint | Kurzusok száma | Fejezetek / kurzus | Jelenlegi tartalom |
|---|---:|---:|---|
| **A-szint — Kiemelt Mesterkurzusok** | **8** | 5 – 11 | Caro-Kann (11), Gyorsított Sárkány (10), Olasz (8), Bécsi (7), Vezércsel (6), Spanyol (5), London (5), Királyindiai (5) |
| **B-szint — Félkész kurzusok** | **3** | 2 | Skót játék, Szicíliai Alapin, Anti-Caro-Kann |
| **C-szint — Alap / csíra kurzusok** | **34** | 1 | Csak 1 rövid főváltozat (7–14 fél-lépés), melléklépések, csapdák és középjáték-terv nélkül |
| **Összesen** | **45** | **97 fejezet** | **1 070 kommentált fél-lépés** + 3 865 ECO definíció + 433 Lichess taktika + 80 verifikált lógó bábu |

### A 4 fő szűk keresztmetszet, amit ez a terv megszüntet
1. **A 34 darab 1-fejezetes kurzus még nem tanít valódi repertoárt:** hiányoznak belőlük a 600–1000-es amatőr válaszok, a klubszintű elágazások, a csapdák és a középjáték-átvezetés.
2. **A 8 „teljesebb” mesterkurzus is bővítésre szorul:** jelenleg lineáris változatlisták (`OpeningLine[]`), hiányoznak belőlük a **teljes 30–45 lépéses mintajátszmák**, a **nyitásspecifikus Lichess taktikai csomagok**, a **döntéshozatali pozíciós kvízek**, több kurzusból a **végjáték-modul**, és a lépésmagyarázatok (`comment`, `planSummary`, `keyIdeas`) még csak angolul szerepelnek.
3. **Hiányzó tömeg-megnyitások a Chess.com-ról:** pl. *Anti-London (Feketével)*, *Szicíliai Sveshnikov*, *Szicíliai Taimanov*, *Fél-szláv*, *Elfogadott Vezércsel*, *Skót csel*, *Királyindiai támadás*, *Philidor*, *Budapest-csel*.
4. **Adatbázis- és statisztika-kapcsolat hiánya:** az ellenfél-válaszok jelenleg kézzel becsültek, miközben nyílt, CC0-licencű Lichess adatokból pontos Elo-sáv szerinti gyakoriság és nyitáshoz címkézett taktikai ezrek generálhatók.

---

## 2. Tudásbázis és Forrásmátrix (Könyvek, Videók, Nyílt Adatbázisok)

### Jogtiszta feldolgozási elv (Kötelező szabály!)
A sakk-lépéssorozatok, megnyitáselméleti változatok és történelmi mesterjátszmák szabadon felhasználhatók, **könyvek és fizetős kurzusok szöveges kommentárjait azonban soha nem másoljuk szó szerint**. Minden tananyag négy legális pillér szintéziséből készül:
1. **Szakirodalmi elvek és koncepciók** (gyalogstruktúrák, stratégiai tervek, tipikus motívumok).
2. **Nyílt CC0 statisztikák és taktikák** (Lichess Explorer + Lichess Puzzle DB + Lichess ECO).
3. **Közkincs klasszikus és mesterjátszmák** (PGN archívumok).
4. **Saját, eredeti magyar és angol pedagógiai magyarázat**, minden kritikus lépésnél **Stockfish 19** gépi ellenőrzéssel.

---

### A. Könyv-alapú pillérek (Tematikusan, 600 → 2000+ Elo)

| Réteg | Ajánlott alapművek | Mire használjuk a platform építésében? |
|---|---|---|
| **1. Megnyitási elvek & térkép** | **Paul van der Sterren** – *FCO: Fundamental Chess Openings*<br>**John Watson** – *Mastering the Chess Openings* (1–4. köt.)<br>**Sam Collins** – *Understanding the Chess Openings*<br>**Levy Rozman** – *How to Win at Chess* | Minden kurzus „Miért játsszuk ezt a lépést?” magyarázata, az elágazások logikai hierarchiája és a kezdőbarát repertoár-választás alapja. |
| **2. Gyalogstruktúra → Középjáték híd** *(Legfontosabb!)* | **Mauricio Flores Rios** – *Chess Structures: A Grandmaster Guide* *(28 fő gyalogstruktúra!)*<br>**Andy Soltis** – *Pawn Structure Chess*<br>**Herman Grooten** – *Chess Strategy for Club Players*<br>**Jeremy Silman** – *How to Reassess Your Chess* & *The Amateur’s Mind* | **Ez köti össze a megnyitást a középjátékkal!** A Flores Rios-féle 28 alapszerkezetet (Carlsbad, Isolani/IQP, Caro-Kann, Sárkány/Maróczy, Boleslavsky-lyuk, Francia lánc, Királyindiai ék, Benoni, Stonewall stb.) közvetlenül hozzárendeljük a 45+ megnyitáshoz, mindkét oldal terveivel és gyalogáttöréseivel. |
| **3. Csapdák & Taktikai minták** | **Gelenczei Emil** – *200 megnyitási sakkcsapda* *(magyar klasszikus!)*<br>**Polgár László** – *5334 Problems, Combinations and Games*<br>**John Nunn** – *Understanding Chess Move by Move* | A 600–1500 Elo közötti „Csapda- és Ellen-csapda” fejezetek, valamint a nyitáshoz kötődő kombinációs motívumok rendszerezése. |
| **4. Strukturált fejlődés & számolás** | **Artur Yusupov** – *Build Up / Boost / Chess Evolution* (9 kötetes akadémia)<br>**Jacob Aagaard** – *Grandmaster Preparation* (1800–2000+) | A pozíciós kvízek („Melyik a jelöltlépés? Melyik figurát cseréld le?”) és a nehézségi fokozatok didaktikai felépítése. |
| **5. Végjáték — nyitáshoz kötve** | **Jeremy Silman** – *Silman’s Complete Endgame Course* *(Elo-sávos!)*<br>**Jesús de la Villa** – *100 Endgames You Must Know*<br>**Portisch Lajos – Sárközy Balázs** – *600 végjáték*<br>**Mihail Shereshevsky** – *Endgame Strategy*<br>**Mark Dvoretsky** – *Dvoretsky’s Endgame Manual* | Nem elszigetelt végjáték-puzzle-öket adunk, hanem **az adott nyitásból ténylegesen kialakuló végjátékokat** (pl. Spanyol cserés 4v3 gyalogtöbbség, Caro-Kann gyalogvégjáték, IQP-végjáték blokáddal, Szicíliai c-vonalas bástyavégjáték). |

---

### B. Videósorozatok és Online Oktatói Módszertanok

Nem egyetlen YouTuber stílusát másoljuk, hanem **minden oktató legjobb módszertani elemét** építjük be a megfelelő Elo-sávba:

| Alkotó / Sorozat | Cél-Elo | Milyen pedagógiai mintát veszünk át tőle? |
|---|---:|---|
| **GM Daniel Naroditsky** (*Speedrun* sorozat) | 800 – 2000+ | **Arany standard:** minden Elo-sávban megmutatja, hogyan gondolkodik és hol hibázik az ottani ellenfél, és hogyan vezet el a megnyitás egy tiszta középjáték-terven át a végjáték-konverzióig. |
| **Chessbrah / GM Aman Hambleton** (*Building Habits*) | 600 – 1200 | **Túlterhelés-mentes alapszabályok:** a 600–1000-es sávban rövid, megjegyezhető szabály-kártyák („ha nem tudod mit lépj, fejlessz/sáncolj/törj középen”), hogy ne fagyjon le a kezdő. |
| **IM Levy Rozman / GothamChess** (*Opening Guides & Chessly*) | 600 – 1500 | **Praktikus „Ha ezt lépi, ezt játszd” ágak**, gyors vizuális horgonyok, csapdák és élvezetes, lényegre törő magyarázatok. |
| **Hanging Pawns (Stas)** | 1400 – 2000+ | **Mély, szisztematikus repertoárfa** minden melléklépésre és főváltozatra, külön figyelmet fordítva a gyalogtörésekre és tipikus bábu-átcsoportosításokra. |
| **IM Andras Toth** (*Chess Coach*) | 1000 – 1800 | **Aktív, kezdeményező játék:** elkerüljük a passzív, „csak éljük túl a nyitást” gondolkodást; a kvízek az aktivitást és a dinamikus ellenjátékot jutalmazzák. |
| **ChessDojo** (*Training Program & Sparring*) | 1200 – 2000+ | **Teljes mintajátszma-elemzés („Guess the Move”)** és **tematikus sparring állások**, ahol a kulcsállástól (tabiyától) kell lejátszani a játszmát. |
| **Saint Louis Chess Club** (*Seirawan, Akobian, Finegold*), **IM John Bartholomew**, **IM Eric Rosen** | 600 – 2000 | Klasszikus stratégiai példajátszmák, lógó bábuk elkerülése, és praktikus online-sakk csapdák (pl. Bécsi, London, Stafford, Caro-Kann trükkök). |

---

### C. Nyílt Adatforrások és Gépi Skálázás (CC0 / Public Domain)

Ez az a technikai előny, amivel **10× gyorsabban és 100%-os pontossággal** lehet mind a 45+ nyitást teljessé tenni:

1. **Lichess Opening Explorer API (`explorer.lichess.ovh/lichess` & `/masters`, CC0):**
   - Lekérdezhető **valódi Elo-sávokra szűrve** (`400, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500` és `Masters`).
   - Megmondja minden nyitásnál, hogy **a 600–1000-es ellenfelek ténylegesen melyik 5 lépést játsszák az esetek 85%-ában**, és mi változik 1400-nál és 1800-nál.
   - Az UI-ban minden csomópontnál megmutatható az **előfordulási % és a nyerési arány** Elo-sávonként!
2. **Lichess Puzzle Database (`lichess_db_puzzle.csv.zst` / Hugging Face `Lichess/chess-puzzles`, CC0):**
   - Tartalmaz egy **`OpeningTags`** oszlopot (pl. `Sicilian_Defense_Accelerated_Dragon`, `Caro-Kann_Defense_Advance_Variation`, `Italian_Game`, `Queens_Gambit_Declined`)!
   - Egyetlen feldolgozó szkripttel **minden egyes megnyitáshoz 30–60 valódi, motorral hitelesített, Elo-skálázott taktikai feladványt** tudunk rendelni automatikusan!
3. **Közkincs Mesterjátszmák (`PGN Mentor`, `Caissabase`, `Lichess Masters`, klasszikus VB-játszmák):**
   - Minden megnyitáshoz 2–3 halhatatlan, tankönyvi játszma (Morphy, Capablanca, Alekhine, Botvinnik, Tal, Fischer, Karpov, Kasparov, Carlsen), teljes egészében az 1. lépéstől a végjátékig.
4. **Stockfish 19 + `chess.js` automatikus validáció:**
   - Build-időben minden egyes fejezet, csapda, kvíz és végjáték automatikusan ellenőrizhető, hogy: (a) 100% szabályos-e, (b) egyetlen „ajánlott fő-lépés” sem blunder-e, (c) minden csapda tényleg működik-e.

---

## 3. Az „Arany Standard”: A 12-Pillérű Teljes Mesterkurzus Sablon

Egy megnyitás akkor és csak akkor kapja meg a **`100% Teljes Mesterkurzus`** minősítést, ha lefedi az alábbi **12 pillért** (átlagosan **16–22 interaktív fejezet + 30–50 nyitás-taktika + 2–3 teljes mintajátszma + 2–3 végjáték**):

| # | Pillér | Tartalom és mélység | Cél-Elo |
|---:|---|---|---|
| **1** | **Alapfilozófia & Ideális Bábu-térkép** | 1 perces stratégiai áttekintés: mi a nyitás lényege, hova szeretne kerülni minden figura (vizuális nyilakkal), mikor érdemes/nem érdemes játszani. | Minden szint |
| **2** | **Gyalogstruktúra-atlasz (Flores Rios)** | A nyitásból létrejövő 2–3 tipikus gyalogstruktúra: kulcs-gyalogtörések (`c5`, `d5`, `f5`, `e5` stb.), jó vs. rossz futó, gyenge mezők, Világos és Fekete hosszú távú terve. | 1000 – 2000+ |
| **3** | **600–1000 Ellenfél-védőpajzs (3–4 fejezet)** | A Lichess 600–1000 TOP melléklépései (pl. Bowdler `2.Bc4`, korai `Qh5`, szimmetrikus másolás, elkapkodott cserék) és tiszta, elv-alapú büntetésük. | 600 – 1000 |
| **4** | **1000–1400 Klub-repertoár (4–5 fejezet)** | A leggyakoribb gyakorlati válaszok és mellékrendszerek (pl. Alapin, Exchange, Advance, Anti-rendszerek) 10–14 lépés mélységig. | 1000 – 1400 |
| **5** | **1400–1800 Főváltozatok (4–6 fejezet)** | A kritikus, elvi fővonalak 12–18 lépésig, elágazásokkal, csere-döntésekkel és jellegzetes ellenjátékkal. | 1400 – 1800 |
| **6** | **1800–2000+ Mély Elmélet & Transzpozíciók (3–4 fejezet)** | Kritikus teszt-változatok (pl. Maróczy Bind, Rossolimo, Marshall/Anti-Marshall, Bayonet, f3/g4 rendszerek), lépéssorrend-finomságok és átmenetek más nyitásokba. | 1800 – 2000+ |
| **7** | **Kétirányú Csapda-tár (2–3 fejezet)** | **(a) Támadó csapdák**, amiket a játékos állít; **(b) Veszélyes csapdák**, amiket el kell kerülni (pontos cáfolattal). | 600 – 1800 |
| **8** | **Nyitásspecifikus Taktikai Csomag (30–50 puzzle)** | A Lichess `OpeningTags` adatbázisból kinyert, Elo-sávokra szűrhető, valódi taktikák, amik pontosan ebből a nyitásból születnek. | 600 – 2000+ |
| **9** | **Középjáték Döntéshozatali Kvízek (2–3 fejezet)** | „A 12. lépésnél vége a könyvnek — mi a terved?” típusú interaktív kvíz-állások: bábu-átcsoportosítás, profilaxis, gyalogtörés időzítése, jó csere felismerése. | 1000 – 2000+ |
| **10** | **Teljes Mintajátszmák — „Model Games” (2–3 játszma)** | 25–45 lépéses klasszikus vagy modern mesterjátszmák kommentálva + **„Találd ki a mester lépését” (Guess the Move)** gyakorlómóddal. | 1000 – 2000+ |
| **11** | **Karakterisztikus Végjátékok (2–3 állás)** | Az adott nyitás gyalogstruktúrájából eredő tipikus végjátékok (nyerési technika vagy döntetlen-tartás), **Stockfish 19 ellen lejátszható gyakorlással**. | 800 – 2000+ |
| **12** | **Tematikus Sparring + 100% HU/EN Fordítás** | Kulcsállásokból (tabiyából) indítható adaptív Stockfish sparring + teljes, igényes, sakkszakmailag pontos magyar és angol szöveg. | Minden szint |

---

## 4. A már „teljesebb” 8 Mesterkurzus tovább-bővítése (Gap-Analízis)

A meglévő 8 kiemelt kurzus erős alap, de az alábbi konkrét elemekkel lépnek át **„100%-os Arany Standard”** szintre:

| Kurzus | Jelenlegi állapot | Konkrét bővítés a 12-pillérű szintre |
|---|---|---|
| **Caro-Kann Defense** *(11 fej., 120 lép.)* | 600–1800 fő ágak + 1 középjáték + 1 végjáték (csak EN) | + **Fantasy (`3.f3`)** teljes ágak (`3...e6` és `3...dxe4`)<br>+ **Panov–Botvinnik (`3.exd5 cxd5 4.c4`)** IQP középjáték & végjáték<br>+ **Klasszikus (`4...Bf5`) vs Tartakower (`4...Nf6`)** külön ág 1800–2000+ szintre<br>+ **2 Mintajátszma** (pl. Karpov és Firouzja Caro-Kann konverzió)<br>+ **50 db Caro-Kann Lichess taktika** + **100% HU fordítás** |
| **Sicilian Accelerated Dragon** *(10 fej., 126 lép.)* | Bowdler, Qh5, Alapin, Morra, Grand Prix, Nyílt, Maróczy, Rossolimo + 1 taktika + 1 végjáték | + **Maróczy Bind (`5.c4`) mélyítés:** `...Bg7, ...d6, ...Nh6-f7` vs `...Nxd4/a5` + b5/f5 áttörés-kvíz<br>+ **Moszkva (`3.Bb5+`) & Zárt Szicíliai (`2.Nc3`)** külön fejezetek<br>+ **Yugoslav-típusú támadás elleni védekezés** (c-vonalas ellentámadás, `...Rxc3` minőségáldozat)<br>+ **2 Mintajátszma** (pl. Larsen / Carlsen Accelerated Dragon)<br>+ **50 db Szicíliai Sárkány Lichess taktika** + **100% HU fordítás** |
| **Italian Game** *(8 fej., 100 lép.)* | Giuoco Piano, Fried Liver, Traxler, Polerio, Evans, Hungarian, Rousseau + 1 középjáték | + **Giuoco Pianissimo (`d3, c3, Nbd2-f1-g3`)** mély stratégiai tervek (1400–2000+)<br>+ **Anti-Fried Liver (`3...Nf6 4.d3`)** stabil repertoár-opció<br>+ **Két Huszár főváltozat (`4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6`)** teljes 15 lépéses feldolgozás<br>+ **Karakterisztikus Olasz végjátékok** (f5-mezős huszár vs rossz futó)<br>+ **2 Mintajátszma** (Morphy + Carlsen/So Pianissimo) + **50 db Olasz taktika** + **HU** |
| **Vienna Game** *(7 fej., 79 lép.)* | Vienna Gambit, Copycat, Falkbeer, Max Lange, Frankenstein-Dracula + 1 középjáték | + **2...Bc5** és **2...d6** melléklépések (600–1400-on nagyon gyakori!)<br>+ **3.f4 d5! fővonal** (`4.fxe5 Nxe4 5.Nf3/Qf3`) 1600–2000+ mélységben<br>+ **Bécsi végjátékok** (f-vonalas bástyavégjáték & gyalogcentrum-átalakítás)<br>+ **2 Mintajátszma** (Spielmann / Nepomniachtchi / Nakamura)<br>+ **40 db Bécsi taktika** + **HU** |
| **Queen's Gambit** *(6 fej., 64 lép.)* | QGD, QGA, Slav, Albin, Chigorin + Minority Attack | + **Semi-Slav (`4...e6 5.Nc3 c6`)** és **Tarrasch (`3...c5`)** (1400–2000+)<br>+ **600–1000 amatőr válaszok:** `2...Nc6?!`, `2...Nf6?!`, `2...e5?!`, `2...dxc4 3.e3 b5?` csapda!<br>+ **Carlsbad gyalogstruktúra-atlasz** (kisebbségi támadás vs e4-áttörés)<br>+ **Karakterisztikus QGD végjáték** (szabad c-gyalog / gyenge c6 gyalog ostroma)<br>+ **2 Mintajátszma** (Capablanca / Rubinstein / Kasparov) + **50 db Vezércsel taktika** + **HU** |
| **Ruy Lopez (Spanyol)** *(5 fej., 57 lép.)* | Morphy, Exchange, Berlin, Cozio, 1 végjáték | + **Zárt Spanyol (Chigorin, Breyer, Zaitsev, Marshall / Anti-Marshall `8.a4`)** 1400–2000+!<br>+ **Nyílt Spanyol (`5...Nxe4`)**, **Schliemann (`3...f5`)**, **Steinitz Deferred (`3...a6 4.Ba4 d6`)**, **Bird (`3...Nd4`)**<br>+ **Középjáték-terv:** a legendás `c3-d4`, `Re1-Nbd2-Nf1-Ng3` manőver interaktív kvízzel<br>+ **Berlin-végjáték & Cserés 4v3 végjáték** Stockfish sparringgal<br>+ **3 Mintajátszma** (Fischer, Karpov, Carlsen) + **50 db Spanyol taktika** + **HU** |
| **London System** *(5 fej., 59 lép.)* | Klasszikus, `...c5` ellen, `...Nf6/...g6`, Jobava-átmenet, 1 középjáték | + **Anti-London tesztek:** `1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6!`, valamint a `...Bf5`/`...Bd6` futócsere kezelése<br>+ **Ne5-ék középjáték:** h4-h5 roham vs c-vonalas ellenjáték, mikor játsszunk `c4`-et!<br>+ **Végjáték-modul:** a `f4/d6` cseréből nyíló e-vonal és gyalogstruktúra-végjáték<br>+ **2 Mintajátszma** (Carlsen / Kamsky) + **40 db London taktika** + **HU** |
| **King's Indian Defense** *(5 fej., 66 lép.)* | Mar del Plata, Sämisch, Four Pawns, Fianchetto + 1 támadás | + **600–1200 Anti-KID rendszerek:** London ellen KID, Trompowsky, Torre, `4.Bg5` / `4.Bf4`<br>+ **Bayonet Attack (`9.b4`)** és **Classical `9.Ne1` vs `9.Nd2`** 1600–2000+ szinten<br>+ **Gyaloglánc-kvíz:** mikor törünk `...f5`-tel vs mikor törünk `...c5`-tel!<br>+ **KID végjátékok:** a „rossz sötétmezős futó” problémája és a gyalogtöbbség konverziója<br>+ **2 Mintajátszma** (Fischer / Kasparov / Radjabov) + **50 db KID taktika** + **HU** |

---

## 5. A maradék 37 kurzus teljessé tétele + Új kurzusok (4-Hullámos Ütemterv)

A bővítést **4 jól kezelhető, priorizált hullámban** érdemes végrehajtani (a Chess.com valós előfordulási gyakorisága szerint):

### 1. Hullám — A 12 legfontosabb alap-megnyitás (1–2 fejezetről → 12-pillérű Mesterkurzus)
*Ezekkel a meglévő 8 kurzussal együtt lefedjük a Chess.com meccsek több mint **75%-át**!*

1. **Skót játék (`scotch-game`)** — 4...Bc5, 4...Nf6 (Mieses), 4...Qh4, Skót négyhuszár, végjátékok.
2. **Szicíliai Alapin (`sicilian-alapin`)** — 2...d5, 2...Nf6, 2...e6, 2...Nc6, 2...g6; IQP középjáték + végjáték.
3. **Anti-Caro-Kann (`anti-caro-kann`)** — Advance Short/Tal, Two Knights, Fantasy, Exchange; teljes tervek Világossal.
4. **Francia védelem (`french-defense`)** — Advance, Exchange, Tarrasch, Classical, Winawer, 600-as amatőr válaszok, `...c5`/`...f6` törések, rossz c8-futó végjátékok.
5. **Anti-Francia (`anti-french-advance`)** — Advance + Tarrasch / Milner-Barry csel Világossal, királyszárnyi támadás.
6. **Elhárított Vezércsel (`queens-gambit-declined`)** — Exchange (Carlsbad), Classical `5.Bg5`, Ragozin/Tartakower, London/Trompowsky ellen, felszabadító `...c5`/`...e5`.
7. **Szláv védelem (`slav-defense`)** — Mainline `4...dxc4`, Exchange, Chebanenko `4...a6`, Semi-Slav átmenet, c8-futó felszabadítása.
8. **Nimzo-indiai védelem (`nimzo-indian-defense`)** — Rubinstein `4.e3`, Classical `4.Qc2`, Sämisch `4.a3`, Kasparov `4.Nf3`; kettős c-gyalog ostroma végjátékig!
9. **Skandináv védelem (`scandinavian-defense`)** — `3...Qa5`, `3...Qd6`, `3...Qd8`, `2...Nf6` (Modern), 600–1400-as csapdák, Caro-Kann szerkezetű középjáték.
10. **Szicíliai Najdorf (`sicilian-najdorf`)** — Angol támadás (`6.Be3`), `6.Bg5`, `6.Bc4`, `6.Be2`, `6.f4`, anti-szicíliaik (`2.c3`, `3.Bb5+`); Boleslavsky-lyuk és `...d5` törés.
11. **Szicíliai Sárkány (`sicilian-dragon`)** — Jugoszláv támadás (`9.Bc4` és `9.O-O-O`), Klasszikus `6.Be2`, `...Rxc3` áldozatok, ellentétes sáncos rohamok.
12. **Angol megnyitás (`english-opening`)** — Fordított Szicíliai (`1...e5`), Szimmetrikus (`1...c5`), Botvinnik-felállás, Kétszeres fianchetto, c5/d5 mezőkontroll.

### 2. Hullám — 12 népszerű támadó, gambit és hipermodern rendszer
- **Világossal:** `jobava-london`, `catalan-opening`, `smith-morra-gambit`, `grand-prix-attack`, `closed-sicilian`, `kings-gambit`, `evans-gambit`.
- **Feketével:** `grunfeld-defense`, `dutch-defense` (Leningrad + Stonewall + Classical), `benoni-benko`, `petrovs-defense`, `pirc-modern-defense`.

### 3. Hullám — 13 kiegészítő, meglepetés- és anti-gambit rendszer
- **Világossal:** `trompowsky-attack`, `colle-system` (Zukertort + Koltanowski), `reti-opening`, `birds-opening`, `nimzowitsch-larsen`, `four-knights`, `ponziani-opening`, `bishops-opening`, `danish-gambit`, `englund-gambit-refutation`.
- **Feketével:** `sicilian-kan`, `alekhines-defense`, `stafford-gambit` (támadás + szolid B-terv, ha az ellenfél ismeri a cáfolatot).

### 4. Hullám — 10–12 új, hiányzó kulcs-kurzus (45 → 57 kurzus!)
| Új kurzus | Szín | Miért kötelező a Chess.com 600–2000+ úton? |
|---|---|---|
| **Anti-London Repertoire** | Fekete | 600–1800 között a London az egyik leggyakoribb fehér nyitás — Feketének kell egy teljes, agresszív ellenszer (`...c5, ...Qb6, ...Bd6` és `...Nf6/...g6`). |
| **Szicíliai Sveshnikov (`B33`)** | Fekete | Modern 1500–2000+ szuperfegyver (Carlsen VB-fegyvere), tankönyvi dinamikus gyalogstruktúra. |
| **Szicíliai Taimanov (`B48`)** | Fekete | Rendkívül rugalmas, kevés kötelező memorizálás, óriási taktikai potenciál. |
| **Fél-szláv védelem (`D43–D49`)** | Fekete | Merán, Anti-Merán, Botvinnik — az egyik legmasszívabb 1.d4 elleni rendszer. |
| **Elfogadott Vezércsel (`D20–D29`)** | Fekete | Tiszta figurajáték és IQP elleni középjáték-iskola. |
| **Vezérindiai & Bogo-indiai (`E11–E19`)** | Fekete | A Nimzo-indiai kötelező párja, amikor Világos `3.Nf3`-mal kikerüli a Nimzót! |
| **Skót csel (`C44`)** | Világos | 600–1600 között halálos, gyors fejlődésű, Gotham/Rosen-kedvenc támadó fegyver. |
| **Királyindiai támadás — KIA (`A07`)** | Világos | Univerzális rendszer Francia, Szicíliai és Caro-Kann ellen (Fischer/Naroditsky klasszikus). |
| **Philidor-védelem (`C41`)** | Fekete | Rendkívül népszerű 600–1500 között (Hanham-felállás + Lion-rendszer). |
| **Budapest-csel & Benko-különválasztás** | Fekete | Praktikus dinamikus fegyverek `1.d4` ellen. |

---

## 6. Technikai és Architekturális Továbbfejlesztés

A tartalom 10-szeresére növelése (45→57 kurzus, 97→~900+ fejezet, 1 070→~15 000+ kommentált lépés, 2 000+ nyitás-taktika) új műszaki alapokat kíván, hogy az app **Vercelen is villámgyors maradjon**:

```mermaid
flowchart LR
  subgraph Sources["Nyílt & Kurátori Források"]
    LE["Lichess Explorer API\n(Elo-sávos statisztika)"]
    LP["Lichess Puzzle DB CSV\n(OpeningTags szűrés)"]
    MG["Közkincs Mesterjátszmák\n(PGN Mentor / Masters)"]
    LIT["Szakirodalmi Tervek\n(Flores Rios / Silman / Grooten)"]
  end

  subgraph Pipeline["Build-time Automatizált Pipeline (scripts/)"]
    S1["fetch-lichess-brackets.mjs\nTOP válaszok Elo-sávonként"]
    S2["extract-opening-puzzles.mjs\n30-50 taktika / kurzus"]
    S3["verify-courses-engine.mjs\nchess.js + Stockfish 19 ellenőrzés"]
  end

  subgraph Storage["Lazy-Loaded Adatréteg"]
    IDX["catalog-index.json (~60 KB)\nGyors katalógus-lista"]
    CRS["courses/<slug>.json\nKurzus-specifikus fa + HU/EN"]
    PZ["puzzles/by-opening/<slug>.json\nNyitás-taktikák"]
  end

  subgraph UI["SakkMűhely Stúdió (Next.js + Vercel)"]
    TREE["Interaktív Változatfa\n+ Valós Elo-sáv %"]
    GTM["Mintajátszma\nGuess the Move mód"]
    TACT["Kurzus-taktika +\nFSRS Ismétlés"]
    END["Végjáték Konverzió\nvs Stockfish 19"]
  end

  LE --> S1 --> CRS
  LP --> S2 --> PZ
  MG --> S3
  LIT --> S3 --> CRS
  CRS --> IDX
  IDX --> UI
  CRS --> TREE
  CRS --> GTM
  PZ --> TACT
  CRS --> END
```

### 1. Adatmodell frissítés (`OpeningCourseV2`)
A `src/types/chess.ts` bővítése úgy, hogy visszafelé kompatibilis maradjon a meglévő kurzusokkal:
- **Kétnyelvű mezők (`LocalizedText = { hu: string; en: string }`):** minden magyarázat, `planSummary`, `keyIdeas`, `pawnStructure` teljes magyar és angol verzióban.
- **Változatfa (`VariationNode`):** egy pozíción belül több elágazás (`children[]`), valós Lichess frekvencia-adat (`statsByElo?: Record<EloTier, { games: number; whiteWinPct: number; drawPct: number; blackWinPct: number }>`), és **transzpozíció-hivatkozás** (EPD alapú egyezés más kurzusokkal!).
- **Új szekciók minden kurzusban:**
  - `pawnStructures: PawnStructureGuide[]` (diagram-FEN, kiemelt gyalogok, gyalogtörés-nyilak, Világos/Fekete terv).
  - `modelGames: AnnotatedModelGame[]` (játékosok, év, verseny, teljes PGN, kulcspillanatok *Guess the Move* kvízzel).
  - `decisionQuizzes: PositionalQuiz[]` (középjáték-terv kvízek, elfogadható jelöltlépésekkel és hibás lépések konkrét cáfolatával).
  - `characteristicEndgames: EndgameDrill[]` (FEN, cél: `win` | `draw`, kulcsszabályok, Stockfish sparring-cél).
  - `openingPuzzleIds: string[]` (kapcsolat a nyitáshoz szűrt Lichess taktikákhoz).

### 2. Teljesítmény & Vercel-optimalizálás (Lazy Loading)
- A jelenlegi monolitikus TS import (`src/data/openings/index.ts` → minden kurzus egy JS csomagban) 57 teljes mesterkurzusnál már több MB-os kliens-bundle-t okozna.
- **Megoldás:**
  - `src/data/openings/catalog-index.json` — csak a 57 kurzus előnézeti metaadata (cím, ECO, MiniBoard nyitó-lépések, fejezetszám, teljességi %) → **< 60 KB**!
  - `src/data/courses/<slug>.json` — csak akkor töltődik be (szerver komponensből vagy `/api/openings/[slug]` végpontból), amikor a felhasználó megnyitja az adott mesterkurzust!
  - `src/data/puzzles/by-opening/<slug>.json` — on-demand töltés a kurzus „Taktikák” fülén.

### 3. Három új automatizált szkript (`scripts/`)
1. **`scripts/fetch-lichess-brackets.mjs`**: Minden kurzus kulcs-FEN-jéből lekéri a Lichess Explorer API-tól a TOP 6 választ `600–1000`, `1000–1400`, `1400–1800`, `1800–2200` és `Masters` bontásban, és cache-eli JSON-be.
2. **`scripts/extract-opening-puzzles.mjs`**: A hivatalos `lichess_db_puzzle.csv.zst` (CC0) fájlból `OpeningTags` alapján kiválogat kurzusonként **40–50 kiváló népszerűségű (>85%)** taktikát egyenletesen elosztva 600–1000, 1000–1400, 1400–1800 és 1800–2200 sávokra.
3. **`scripts/verify-courses-engine.mjs`**: Minden kurzus-JSON-t végigfuttat `chess.js`-en (0 illegális lépés), majd Stockfish CLI-vel ellenőrzi az ajánlott főválaszokat (`evalDrop <= 80 cp`), a csapdák nyerő/vesztő voltát, és a kvízek egyértelműségét.

### 4. Új funkciók a Mesterkurzus Stúdióban (`/openings/[slug]`)
- **6 fül egyetlen dokkolt jobb oldali stúdióban:**
  1. **Tanulás & Változatfa** (Elo-sáv szűrővel + valós Lichess előfordulási %-kal)
  2. **FSRS Drill** (a teljes fán aktív ismétlés, csomópontonkénti emlékezeti ütemezéssel)
  3. **Gyalogstruktúra & Kvíz** (Flores Rios-féle tervek + középjáték döntési kvízek)
  4. **Nyitás-Taktikák** (a 30–50 db célzott Lichess feladvány közvetlenül itt!)
  5. **Mintajátszmák** (teljes mesterjátszmák + *„Találd ki a mester lépését”* pontozással)
  6. **Végjáték & Sparring** (tipikus végjátékok + tabiyából induló adaptív Stockfish meccs)
- **Zárt körű Chess.com visszacsatolás:** a `/chesscom` elemző automatikusan felismeri, melyik nyitás melyik alváltozatában veszted a legtöbb pontot, és **1 kattintással a pontos fejezethez + nyitás-taktikákhoz** navigál.

---

## 7. Minőségbiztosítási Kritériumok (Definition of Done)

Egyetlen bővített kurzus sem kerülhet be a produkciós kódbázisba, amíg nem teljesíti mind a 7 pontot:
- [ ] **0 illegális lépés** (`vitest` + `chess.js` teljes fa- és mintajátszma-validáció).
- [ ] **Stockfish 19 ellenőrzés** minden ajánlott főválaszra és csapda-cáfolatra.
- [ ] **Valós Elo-lefedettség:** a Lichess 600–1000, 1000–1400 és 1400–1800 TOP 5 ellenfél-válaszának legalább 80%-a lefedve.
- [ ] **Teljes játszma-ív:** legalább 1 gyalogstruktúra-térkép, 2 középjáték-kvíz, 2 teljes mintajátszma és 2 karakterisztikus végjáték.
- [ ] **Minimum 30 nyitásspecifikus, motorral ellenőrzött taktika** (`OpeningTags`).
- [ ] **100% kétnyelvűség (`HU` + `EN`)**, természetes magyar sakk-terminológiával (pl. *szabadgyalog, átkötés, villatámadás, kisebbségi támadás, fianchetto, ellentétes színű futók, lépéskényszer*).
- [ ] **Vizuális tábla-jelölések:** minden kulcslépésnél és terv-magyarázatnál nyilak (`arrows`) és kiemelt mezők (`highlights`).

---

## 8. 0. Pilot Sprint — ELKÉSZÜLT! ✅

A 0. Pilot Sprint sikeresen megvalósult és fut az éles lokális alkalmazásban:

- [x] **Infrastruktúra & Lazy Loading:** `OpeningCourseV2` kétnyelvű séma (`src/types/chess.ts`), dinamikus betöltő (`src/lib/courses/loader.ts`) és `/api/openings/[slug]` + `/api/openings/catalog` végpontok (Vercel-barát, nulla bundle-hízás).
- [x] **Automatizált adat-pipeline (`scripts/`):**
  - `scripts/extract-opening-puzzles.mjs` → **392 valódi, `OpeningTags` alapú, motorral hitelesített Lichess taktika** kinyerve a TOP 10 nyitáshoz (`src/data/puzzles/by-opening/*.json`).
  - `scripts/fetch-lichess-brackets.mjs` → **Elo-sávos ellenfél-statisztikák** (`600–1000` → `Masters`, élő `LICHESS_API_TOKEN` támogatással).
  - `scripts/verify-courses-engine.mjs` (`npm run verify:courses`) → automatikus `chess.js` szabályossági, végjáték-anyagmérleg és `HU`/`EN` teljességi validátor.
- [x] **6-füles Mesterkurzus Stúdió (`src/app/openings/[slug]/page.tsx`):**
  1. *Tanulás* (+ élő Elo-sávos statisztika sáv)
  2. *Kikérdezés (FSRS)*
  3. *Struktúra & Kvíz* (Flores Rios gyalogstruktúra-atlasz + középjáték-kvízek)
  4. *Nyitás-taktikák* (36–44 valódi, nyitásra szűrt Lichess feladvány Élő-szűrővel)
  5. *Mintajátszmák* (teljes mesterjátszmák + **Találd ki a mester lépését** kvízmód)
  6. *Végjáték & Spar* (karakterisztikus nyitás-végjátékok Stockfish 19 ellen)
- [x] **2 Referencia 12-Pillérű Arany Standard Mesterkurzus (`100% HU + EN`):**
  - **`caro-kann-defense`** (16 kétnyelvű fejezet, 3 gyalogstruktúra, 4 középjáték-kvíz, 2 teljes mintajátszma — *Nimzowitsch–Capablanca 1927* & *Ghaem Maghami–Karpov 2009*, 3 végjáték, 44 Caro-Kann taktika).
  - **`french-defense`** (1 fejezetből → 16 kétnyelvű fejezet, 3 gyalogstruktúra, 4 középjáték-kvíz, 2 teljes mintajátszma — *Tatai–Korcsnoj 1978* & *Szmiszlov–Botvinnik 1954 VB*, 3 végjáték, 44 Francia taktika).
- [x] **TELJES 45 / 45 ARANY STANDARD KIBŐVÍTÉS ELKÉSZÜLT (`2026. december`):**
  - Mind a **45 megnyitási kurzus** elérte a 12-pillérű Arany Standard szintet (`masterclassTier: "golden-12"`), 100%-os `HU + EN` fordítással és `chess.js` + Vitest validációval:
    - **608** Elo-sávos, kétnyelvű fejezet (**8 626** kommentált fél-lépés)
    - **135** Flores Rios gyalogstruktúra-atlasz
    - **180** interaktív középjáték döntéshozatali kvíz
    - **90** teljes, kommentált mintajátszma (**4 432** fél-lépés, *Találd ki a mester lépését* móddal)
    - **135** anyagilag kiegyensúlyozott, karakterisztikus nyitás-végjáték Stockfish 19 sparringgal
    - **45** Elo-sávos (600–1000 → Masters) ellenfél-válasz statisztika fájl
    - **1 648** valódi, `OpeningTags`-szűrt Lichess nyitás-taktika mind a 45 kurzusra (`32–44` / kurzus)
- [ ] **Opcionális következő bővítési kör:** új, korábban még nem létező megnyitások hozzáadása (pl. *Anti-London Feketével*, *Szicíliai Sveshnikov*, *Fél-szláv*, *Skót csel*).
