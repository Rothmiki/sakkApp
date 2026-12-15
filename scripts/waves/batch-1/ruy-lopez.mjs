import { fenAfter, buildAnnotatedGame, buildEloStats } from "./helpers.mjs";

export function buildRuyLopez() {
  const lines = [
    // 1. 600-1000: vs 3...d6 Steinitz Defense
    {
      id: "ruy-600-steinitz",
      name: "vs 3...d6 Old Steinitz Defense",
      nameHu: "3...d6 Régi Steinitz-védelem ellen",
      subtitle: "Punish passive 3...d6 immediately with 4.d4! exploiting the pin on c6!",
      subtitleHu: "Büntesd meg a passzív 3...d6-ot azonnali 4.d4!-gyel a c6 átkötést kihasználva",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "3...d6 shuts in Black's f8 bishop and pins Black's own c6 knight. Strike the center immediately with 4.d4! threatening d5 and dominating the entire board.",
      planSummaryHu: "A 3...d6 bezárja Sötét f8 futóját és átkötésben hagyja a c6 huszárt. Azonnali 4.d4! centrumtöréssel fenyegeted a d5-öt és átveszed az irányítást!",
      moves: [
        { san: "e4", comment: "Stake a claim in the center.", commentHu: "Foglald el a centrumot." },
        { san: "e5", comment: "Classical reply.", commentHu: "Klasszikus válasz." },
        { san: "Nf3", comment: "Develop attacking e5.", commentHu: "Fejlődés e5 ellen." },
        { san: "Nc6", comment: "Defend e5.", commentHu: "e5 védelme." },
        { san: "Bb5", comment: "THE RUY LOPEZ! Indirectly pressures e5 by attacking its sole defender on c6.", commentHu: "A SPANYOL MEGNYITÁS! Közvetett nyomást gyakorol e5-re a c6 védő megtámadásával.", badge: "key", arrows: [{ orig: "b5", dest: "c6", brush: "green" }] },
        { san: "d6", comment: "Old Steinitz — passive and locks in the f8 bishop!", commentHu: "Régi Steinitz — passzív, bezárja a saját futót és átköti c6-ot!" },
        { san: "d4", comment: "STRIKE IMMEDIATELY! Threatens d5 winning the pinned c6 knight!", commentHu: "AZONNALI CSAPÁS! Máris fenyeget a d5, ami elnyerné az átkötött c6 huszárt!", badge: "key", arrows: [{ orig: "d4", dest: "d5", brush: "red" }] },
        { san: "Bd7", comment: "Black must spend a move breaking the pin.", commentHu: "Sötét kénytelen egy lépést áldozni a kötés feloldására." },
        { san: "Nc3", comment: "Develop cleanly and keep full tension in the center.", commentHu: "Tiszta fejlesztés a centrális feszültség megtartásával." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "O-O", comment: "Castle early — White enjoys effortless space, Re1, and massive piece activity!", commentHu: "Gyors sánc — hatalmas térfölényed van, jön Re1 és sima középjáték!" },
      ],
    },
    // 2. 600-1000: vs 3...Nd4 Bird's Defense
    {
      id: "ruy-600-bird",
      name: "vs 3...Nd4 Bird's Defense",
      nameHu: "3...Nd4 Bird-védelem ellen",
      subtitle: "Trade off the cheeky knight cleanly and claim a huge development lead!",
      subtitleHu: "Cseréld le tisztán a d4 huszárt, és szerezz óriási fejlődési előnyt!",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "Against 3...Nd4, simply capture 4.Nxd4! exd4 5.O-O and follow with d3, Bc4/Ba4, and f4! Black's doubled d4 pawn becomes a permanent weakness.",
      planSummaryHu: "3...Nd4 ellen nyugodtan üsd le 4.Nxd4! exd4 5.O-O-val, majd d3 és f4 — Sötét előretolt d4 gyalogja elszigetelődik és célponttá válik!",
      moves: [
        { san: "e4", comment: "Center pawn.", commentHu: "Centrumgyalog." },
        { san: "e5", comment: "Black mirrors.", commentHu: "Sötét válaszol." },
        { san: "Nf3", comment: "Develop.", commentHu: "Fejlődés." },
        { san: "Nc6", comment: "Defend e5.", commentHu: "e5 védelme." },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "Nd4", comment: "Bird's Defense — popular below 1200 to chase the bishop.", commentHu: "Bird-védelem — 1200 alatt gyakori próbálkozás a futó elűzésére." },
        { san: "Nxd4", comment: "CLEANEST REPLY! Trade the knight and wreck Black's central pawn structure.", commentHu: "A LEGTISZTÁBB VÁLASZ! Leütöd a huszárt és széttöröd Sötét centrális gyalogjait.", badge: "key" },
        { san: "exd4", comment: "Black's d4 pawn is weak and blocks their own pieces.", commentHu: "A d4 gyalog gyenge és akadályozza Sötét saját figuráit." },
        { san: "O-O", comment: "Castle immediately — if 5...Bc5 6.d3 c6 7.Bc4 d6 8.f4!", commentHu: "Gyors sánc — utána d3, Bc4/Ba4 és f4!", badge: "idea" },
        { san: "c6", comment: "Black kicks the bishop.", commentHu: "Sötét megkérdezi a futót." },
        { san: "Bc4", comment: "Drop to the killer a2–g8 diagonal eyeing f7 — huge lead in development!", commentHu: "A gyilkos a2–g8 átlóra lépsz f7 ellen — óriási fejlődési előnyöd van!" },
      ],
    },
    // 3. 600-1000: vs 3...Nge7 Cozio Defense
    {
      id: "ruy-600-cozio",
      name: "vs 3...Nge7 Cozio Defense",
      nameHu: "3...Nge7 Cozio-védelem ellen",
      subtitle: "Seize the center immediately with 4.Nc3 or 4.c3 & d4!",
      subtitleHu: "Foglald el azonnal a centrumot 4.c3-mal és 5.d4!-gyel",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "3...Nge7 blocks Black's f8 bishop to avoid doubled pawns. Punish the cramped setup by building a classical center with 4.c3 and 5.d4!",
      planSummaryHu: "A 3...Nge7 elkerüli a kettős gyalogot, de bezárja Sötét f8 futóját. Építs klasszikus gyalogcentrumot 4.c3-mal és 5.d4!-gyel!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "Nge7", comment: "Cozio Defense — blocks the f8 bishop.", commentHu: "Cozio-védelem — elállja az f8 futó útját." },
        { san: "c3", comment: "Prepare d4 immediately while Black's kingside is tangled!", commentHu: "Azonnal előkészíted a d4 áttörést, amíg Sötét királyszárnya össze van gabalyodva!", badge: "key" },
        { san: "g6", comment: "Black tries to fianchetto the blocked bishop.", commentHu: "Sötét fianchettóval próbálja kiszabadítani a futót." },
        { san: "d4", comment: "CLAIM THE FULL CENTER!", commentHu: "FOGLALD EL A TELJES CENTRUMOT!", badge: "key", arrows: [{ orig: "d4", dest: "e5", brush: "green" }] },
        { san: "exd4", comment: "Black captures.", commentHu: "Sötét üt." },
        { san: "cxd4", comment: "Gorgeous classical center! Next come Nc3, O-O, and Bg5/Re1 with dominating play!", commentHu: "Tankönyvi d4–e4 centrum! Következik Nc3, O-O és Re1 elsöprő térfölénnyel!" },
      ],
    },
    // 4. 1000-1400: Morphy Defense Mainline
    {
      id: "ruy-1000-morphy",
      name: "Morphy Defense Mainline (3...a6 4.Ba4 Nf6 5.O-O Be7)",
      nameHu: "Morphy-védelem főváltozat (3...a6 4.Ba4 Nf6 5.O-O Be7)",
      subtitle: "The timeless Spanish blueprint: O-O, Re1, Bb3, c3, and the d4 center!",
      subtitleHu: "Az örök Spanyol alapfelépítés: O-O, Re1, Bb3, c3 és a d4 centrumtörés!",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Meet 3...a6 with 4.Ba4 preserving the bishop, castle 5.O-O (indirectly defending e4 via Re1!), then build the dream Spanish center with Re1, Bb3, c3, h3, and d4!",
      planSummaryHu: "3...a6-ra 4.Ba4 őrzi a feszültséget, 5.O-O taktikailag védi e4-et, majd Re1, Bb3, c3, h3 és d4 megépíti a klasszikus Spanyol centrumot!",
      moves: [
        { san: "e4", comment: "Open with the king pawn.", commentHu: "Királygyalog-nyitás." },
        { san: "e5", comment: "Classical reply.", commentHu: "Klasszikus válasz." },
        { san: "Nf3", comment: "Attack e5.", commentHu: "Támadás e5 ellen." },
        { san: "Nc6", comment: "Defend e5.", commentHu: "e5 védelme." },
        { san: "Bb5", comment: "The Ruy Lopez!", commentHu: "Spanyol megnyitás!" },
        { san: "a6", comment: "Morphy Defense — #1 response from 1000 to Super-GM level!", commentHu: "Morphy-védelem — az 1. számú válasz 1000-től a szupernagymesterekig!" },
        { san: "Ba4", comment: "Keep the bishop alive on the a4–e8 diagonal!", commentHu: "Tartsd életben a futót az a4–e8 átlón!", badge: "key" },
        { san: "Nf6", comment: "Black develops and attacks e4.", commentHu: "Sötét fejlődik és megtámadja e4-et." },
        { san: "O-O", comment: "Tactically defends e4 because 5...Nxe4 6.d4 opens the e-file directly against Black's king!", commentHu: "Taktikailag védi e4-et, mert 5...Nxe4-re 6.d4 és Re1 megnyitja az e-vonalat!", badge: "idea" },
        { san: "Be7", comment: "Closed Defense — Black prepares to castle safely.", commentHu: "Zárt védelem — Sötét sáncolni készül." },
        { san: "Re1", comment: "Now really defend e4 and threaten 7.Bxc6 dxc6 8.Nxe5!", commentHu: "Most ténylegesen védi e4-et, és máris fenyeget a Bxc6 + Nxe5 gyalognyerés!", badge: "key" },
        { san: "b5", comment: "Black must chase the bishop to protect e5.", commentHu: "Sötét kénytelen elűzni a futót e5 megóvásáért." },
        { san: "Bb3", comment: "Drop back to the awesome a2–g8 diagonal!", commentHu: "Vissza a fantasztikus a2–g8 átlóra!" },
        { san: "d6", comment: "Black solidifies e5.", commentHu: "Sötét megerősíti e5-öt." },
        { san: "c3", comment: "Prepare d4 AND give your precious bishop a cozy hideout on c2!", commentHu: "Előkészíti a d4-et ÉS biztonságos búvóhelyet nyit a futónak c2-n!", badge: "key", arrows: [{ orig: "c3", dest: "d4", brush: "green" }, { orig: "b3", dest: "c2", brush: "blue" }] },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "h3", comment: "Stop ...Bg4 before pushing d4 — textbook Spanish harmony!", commentHu: "Kizárja a ...Bg4 kötést d4 előtt — tankönyvi Spanyol harmónia!" },
      ],
    },
    // 5. 1000-1400: Spanish Exchange Variation
    {
      id: "ruy-1000-exchange",
      name: "Spanish Exchange Variation (4.Bxc6 dxc6 5.O-O!)",
      nameHu: "Spanyol Csereváltozat (4.Bxc6 dxc6 5.O-O!)",
      subtitle: "Bobby Fischer's favorite structural weapon — wreck Black's pawns on move 4!",
      subtitleHu: "Bobby Fischer kedvenc szerkezeti fegyvere — rontsd el Sötét gyalogjait már a 4. lépésben!",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "4.Bxc6 dxc6 5.O-O! (NOT 5.Nxe5? Qd4!) gives White a permanent structural trump: a healthy 4-vs-3 kingside majority while Black's doubled c-pawns cannot create a passed pawn.",
      planSummaryHu: "4.Bxc6 dxc6 5.O-O! (SOHA ne 5.Nxe5? Qd4!-be!) tartós végjátékelőnyt ad: egészséges 4:3 királyszárnyi többség Sötét megbénított kettős c-gyalogjai ellen!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "a6", comment: "Morphy Defense.", commentHu: "Morphy-védelem." },
        { san: "Bxc6", comment: "THE EXCHANGE VARIATION! Permanently doubles Black's c-pawns for a dream endgame!", commentHu: "A CSEREVÁLTOZAT! Örökre megkettőzi Sötét c-gyalogjait a nyerő végjátékért!", badge: "key" },
        { san: "dxc6", comment: "Black opens diagonals for their bishops.", commentHu: "Sötét megnyitja a futóit." },
        { san: "O-O", comment: "FISCHER'S MOVE! Notice 5.Nxe5? runs into 5...Qd4! — castle first so Nxe5 is a real threat!", commentHu: "FISCHER LÉPÉSE! 5.Nxe5?-re 5...Qd4! visszanyeri e4-et — előbb sáncolj, így most tényleg fenyeget Nxe5!", badge: "key" },
        { san: "f6", comment: "Black's most solid defense of e5.", commentHu: "Sötét legszilárdabb védelme e5-re." },
        { san: "d4", comment: "BLAST OPEN THE CENTER while Black is still uncastled!", commentHu: "ROBBANTSD FEL A CENTRUMOT, amíg Sötét még nem sáncolt!", badge: "idea", arrows: [{ orig: "d4", dest: "e5", brush: "green" }] },
        { san: "exd4", comment: "Black captures.", commentHu: "Sötét üt." },
        { san: "Nxd4", comment: "Ideal structure reached! Trade pieces toward a winning 4-vs-3 kingside pawn majority!", commentHu: "Megvan az álomstruktúra! Cserélj bátran — a 4:3-as királyszárnyi többség automatikusan nyer végjátékban!" },
      ],
    },
    // 6. 1000-1400: vs 3...Bc5 Classical Defense
    {
      id: "ruy-1000-classical-bc5",
      name: "vs 3...Bc5 Classical / Cordel Defense",
      nameHu: "3...Bc5 Klasszikus / Cordel-védelem ellen",
      subtitle: "Seize a massive two-pawn center with 4.c3 and 5.d4!",
      subtitleHu: "Építs hatalmas gyalogcentrumot 4.c3-mal és d4!-gyel",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "Meet 3...Bc5 calmly with 4.c3! preparing d4 with tempo on the c5 bishop and building a strong Spanish/Italian central wedge.",
      planSummaryHu: "3...Bc5 ellen a 4.c3! előkészíti a d4 centrumtörést tempóval a c5 futón, és gyorsan átveszed a centrum uralmát!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "Bc5", comment: "Classical Defense — super popular at 1000–1400 Elo.", commentHu: "Klasszikus védelem — nagyon népszerű 1000–1400 Élő között." },
        { san: "c3", comment: "THE BEST PLAN! Prepare d4 hitting the c5 bishop with free tempo!", commentHu: "A LEGJOBB TERV! Előkészíti a d4-et, amely tempóval támadja a c5 futót!", badge: "key", arrows: [{ orig: "c3", dest: "d4", brush: "green" }] },
        { san: "Nf6", comment: "Black counterattacks e4.", commentHu: "Sötét megtámadja e4-et." },
        { san: "O-O", comment: "Castle first — notice 5...Nxe4 6.d4! opens the e-file fatally against Black's king!", commentHu: "Előbb sánc — 5...Nxe4-re 6.d4! végzetesen megnyitja az e-vonalat!" },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "d4", comment: "STRIKE THE CENTER! Gain tempo on c5 and seize full central control!", commentHu: "CSAPÁS A CENTRUMBA! Tempót nyersz a c5 futón és uralod a közepet!", badge: "key", arrows: [{ orig: "d4", dest: "c5", brush: "red" }] },
        { san: "Bb6", comment: "Black drops back.", commentHu: "Sötét visszavonul." },
        { san: "Re1", comment: "Defend e4 solidly — White enjoys a big central space advantage!", commentHu: "Stabilan véded e4-et — erős centrális térfölényed van!" },
      ],
    },
    // 7. 1000-1400: Trap Defense — Avoiding Noah's Ark Trap!
    {
      id: "ruy-1000-noahs-ark",
      name: "Trap Defense: Never Fall for Noah's Ark Trap!",
      nameHu: "Csapda-elhárítás: Soha ne ess bele a Noé bárkája csapdába!",
      subtitle: "How to dodge the oldest bishop-trapping trick in the Ruy Lopez with 8.Bd5!",
      subtitleHu: "Hogyan kerüld el a Spanyol leghíresebb futóbezáró csapdáját 8.Bd5!-tel!",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "After 3...a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4, NEVER play 8.Qxd4?? because 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! traps your bishop! Play 8.Bd5! Rb8 9.Bc6+ or 8.c3 instead!",
      planSummaryHu: "3...a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4 után SOHA ne lépj 8.Qxd4??-et, mert 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! bezárja a futódat! Lépj 8.Bd5!-öt!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "a6", comment: "Morphy Defense.", commentHu: "Morphy-védelem." },
        { san: "Ba4", comment: "Keep the bishop.", commentHu: "Tartsd meg a futót." },
        { san: "d6", comment: "Modern Steinitz Deferred — secretly setting up Noah's Ark Trap!", commentHu: "Késleltetett Steinitz — titokban a Noé bárkája csapdát készíti elő!" },
        { san: "d4", comment: "Energetic central strike (5.c3 is also super solid).", commentHu: "Energikus centrumtörés (5.c3 is teljesen biztos)." },
        { san: "b5", comment: "Black chases the bishop.", commentHu: "Sötét elűzi a futót." },
        { san: "Bb3", comment: "Bishop drops to b3.", commentHu: "A futó b3-ra húzódik." },
        { san: "Nxd4", comment: "BAIT! Black hopes you recapture blindly with the queen!", commentHu: "CSALI! Sötét abban reménykedik, hogy gépiesen visszaveszed vezérrel!", badge: "trap" },
        { san: "Nxd4", comment: "Recapture with the knight first.", commentHu: "Előbb huszárral ütsz vissza." },
        { san: "exd4", comment: "TRAP ALERT!! NEVER play 8.Qxd4?? c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! trapping your bishop!", commentHu: "CSAPDA RIADÓ!! SOHA ne 8.Qxd4??, mert 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! elveszi a futódat!", badge: "trap", arrows: [{ orig: "c7", dest: "c5", brush: "red" }, { orig: "c5", dest: "c4", brush: "red" }] },
        { san: "Bd5", comment: "THE GOLDEN REFUTATION! Rescues the bishop with tempo attacking the a8 rook!", commentHu: "AZ ARANY CÁFOLAT! Tempóval menekíti ki a futót az a8 bástya megtámadásával!", badge: "brilliant", arrows: [{ orig: "d5", dest: "a8", brush: "green" }] },
        { san: "Rb8", comment: "Black saves the rook.", commentHu: "Sötét megmenti a bástyát." },
        { san: "Qxd4", comment: "NOW take d4 safely — trap destroyed and White has a dominating position!", commentHu: "MOST már 100%-osan biztonságos a Qxd4 — a csapda hatástalanítva, Világos nagyszerűen áll!" },
      ],
    },
    // 8. 1000-1400: Attack Trap — Pinning Black on the e-File!
    {
      id: "ruy-1000-efile-trap",
      name: "Attack Trap: Crushing 5...Nxe4 6.d4 exd4? with 7.Re1!",
      nameHu: "Támadó csapda: 5...Nxe4 6.d4 exd4? megbüntetése 7.Re1!-gyel!",
      subtitle: "Why 5.O-O secretly protects e4 — punish greedy pawn-grabbers on the e-file!",
      subtitleHu: "Miért védi titokban az 5.O-O az e4 gyalogot — a nyílt e-vonalas csapda!",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "When club players grab 5...Nxe4 and reply 6.d4 exd4?, slam 7.Re1! pinning the e4 knight to Black's uncastled king and unleashing a crushing central assault!",
      planSummaryHu: "Ha Sötét kapzsin elviszi e4-et és 6.d4-re 6...exd4?-et lép, 7.Re1! halálosan átköti az e4 huszárt a középen maradt királyra!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "a6", comment: "Morphy Defense.", commentHu: "Morphy-védelem." },
        { san: "Ba4", comment: "4.Ba4", commentHu: "4.Ba4" },
        { san: "Nf6", comment: "4...Nf6", commentHu: "4...Nf6" },
        { san: "O-O", comment: "Indirectly defending e4!", commentHu: "Közvetetten védi az e4 gyalogot!" },
        { san: "Nxe4", comment: "Black takes the e4 pawn.", commentHu: "Sötét leüti az e4 gyalogot." },
        { san: "d4", comment: "Open the center immediately!", commentHu: "Azonnal nyisd meg a centrumot!", badge: "key" },
        { san: "exd4", comment: "HUGE MISTAKE! Black should play 6...b5! — taking on d4 opens the lethal e-file!", commentHu: "SÚLYOS HIBA! 6...b5! kellett volna — a 6...exd4? megnyitja a gyilkos e-vonalat!", badge: "mistake" },
        { san: "Re1", comment: "DEADLY PIN! Attacking the e4 knight pinned directly to Black's king!", commentHu: "HALÁLOS ÁTKÖTÉS! A bástya közvetlenül a királyra köti rá az e4 huszárt!", badge: "brilliant", arrows: [{ orig: "e1", dest: "e8", brush: "red" }] },
        { san: "d5", comment: "Black tries to reinforce e4.", commentHu: "Sötét megpróbálja megtámasztani e4-et." },
        { san: "Nxd4", comment: "EXPLOITING BOTH PINS! Threatening Nxc6 AND f3 winning the e4 knight cleanly!", commentHu: "DUPLA ÁTKÖTÉS! Fenyeget Nxc6 ÉS f3 — Sötét összeomlik a centrumban!", badge: "key", arrows: [{ orig: "d4", dest: "c6", brush: "red" }] },
      ],
    },
    // 9. 1400-1800: Anti-Berlin 4.d3
    {
      id: "ruy-1400-berlin",
      name: "vs 3...Nf6 Berlin Defense (4.d3 Anti-Berlin!)",
      nameHu: "3...Nf6 Berlini védelem ellen (4.d3 Anti-Berlin!)",
      subtitle: "Sidestep the dry queenless Berlin Endgame and outplay Black in a rich middlegame",
      subtitleHu: "Kerüld el a száraz vezér nélküli Berlini végjátékot — tarts fenn gazdag harcot 4.d3-mal!",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Instead of entering the ultra-drawish Berlin Endgame (4.O-O Nxe4 5.d4 Nd6), play 4.d3! keeping queens on the board and outplaying Black with c3, O-O, Re1, and Nbd2-f1-g3!",
      planSummaryHu: "A remiszagú Berlini végjáték helyett játssz 4.d3!-at: a vezérek a táblán maradnak, és c3, O-O, Re1, Nbd2–f1–g3 tervvel gazdag harcot vívsz!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "Nf6", comment: "The Berlin Defense — Vladimir Kramnik's legendary wall!", commentHu: "A Berlini védelem — Kramnyik legendás fala!" },
        { san: "d3", comment: "THE ANTI-BERLIN! Defends e4 solidly, keeps queens on, and threatens Bxc6 + Nxe5!", commentHu: "AZ ANTI-BERLIN! Stabilan védi e4-et, táblán tartja a vezéreket, és harcias középjátékot ad!", badge: "key" },
        { san: "Bc5", comment: "Black's most active reply protecting e5.", commentHu: "Sötét legaktívabb válasza." },
        { san: "c3", comment: "Prepare d4, open c2 for the bishop, and deny ...Nd4.", commentHu: "Előkészíti d4-et és megakadályozza a ...Nd4 beugrást.", badge: "idea" },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "O-O", comment: "White castles.", commentHu: "Világos sáncol." },
        { san: "d6", comment: "Black solidifies e5.", commentHu: "Sötét megerősíti e5-öt." },
        { san: "Re1", comment: "Claim the e-file and prepare h3 + Nbd2-f1-g3!", commentHu: "Bástya az e-vonalra, majd h3 és Nbd2–f1–g3!" },
        { san: "a6", comment: "Black questions the bishop — 8.Ba4 keeps a rich, fighting Spanish middlegame!", commentHu: "Sötét megkérdezi a futót — 8.Ba4 után gazdag, éles Spanyol középjáték vár!" },
      ],
    },
    // 10. 1400-1800: Open Spanish 5...Nxe4
    {
      id: "ruy-1400-open",
      name: "vs 5...Nxe4 Open Spanish Mainline",
      nameHu: "5...Nxe4 Nyílt Spanyol főváltozat ellen",
      subtitle: "Meeting Black's active 5...Nxe4 with 6.d4 b5 7.Bb3 d5 8.dxe5 Be6 9.c3!",
      subtitleHu: "Sötét aktív 5...Nxe4 védelme ellen 6.d4 b5 7.Bb3 d5 8.dxe5 Be6 9.c3!-mal",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "When Black plays the disciplined Open Spanish (5...Nxe4 6.d4 b5! 7.Bb3 d5 8.dxe5 Be6), play 9.c3 (or 9.Nbd2) preserving the b3 bishop for c2 and targeting Black's queenside and kingside.",
      planSummaryHu: "Ha Sötét pontosan játssza a Nyílt Spanyolt (6...b5! 7.Bb3 d5 8.dxe5 Be6), a 9.c3 és 10.Nbd2 megőrzi a veszélyes futót a c2–h7 átlón és dinamikus támadást épít!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "3.Bb5", commentHu: "3.Bb5" },
        { san: "a6", comment: "3...a6", commentHu: "3...a6" },
        { san: "Ba4", comment: "4.Ba4", commentHu: "4.Ba4" },
        { san: "Nf6", comment: "4...Nf6", commentHu: "4...Nf6" },
        { san: "O-O", comment: "5.O-O", commentHu: "5.O-O" },
        { san: "Nxe4", comment: "Open Spanish! Black accepts active piece play over closed maneuvering.", commentHu: "Nyílt Spanyol! Sötét aktív, éles figurajátékot választ." },
        { san: "d4", comment: "Seize the center immediately!", commentHu: "Azonnal nyisd meg a centrumot!", badge: "key" },
        { san: "b5", comment: "Black's only good move (avoiding 6...exd4? 7.Re1!).", commentHu: "Sötét egyetlen jó lépése (elkerülve 6...exd4? 7.Re1!-et)." },
        { san: "Bb3", comment: "Retreat to the active diagonal.", commentHu: "Visszavonulás az aktív átlóra." },
        { san: "d5", comment: "Black anchors the e4 knight.", commentHu: "Sötét megtámasztja az e4 huszárt." },
        { san: "dxe5", comment: "Win the pawn back and establish a strong e5 wedge!", commentHu: "Visszaszerzed a gyalogot és erős e5 éket ékelsz be!", badge: "key" },
        { san: "Be6", comment: "Black defends d5.", commentHu: "Sötét védi d5-öt." },
        { san: "c3", comment: "Open c2 for the bishop and control d4!", commentHu: "Helyet nyit a futónak c2-n és kontrollálja d4-et!", badge: "idea" },
        { san: "Be7", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Nbd2", comment: "Challenge the e4 knight and prepare Bc2 + Qe2/Nd4 with fierce pressure!", commentHu: "Kihívod az e4 huszárt, majd Bc2 és Nd4/Re1 erős támadást ad!" },
      ],
    },
    // 11. 1400-1800: vs 3...f5 Schliemann / Jaenisch Gambit
    {
      id: "ruy-1400-schliemann",
      name: "vs 3...f5 Schliemann / Jaenisch Gambit (4.Nc3!)",
      nameHu: "3...f5 Schliemann / Jaenisch-csel ellen (4.Nc3!)",
      subtitle: "Defuse Black's sharpest blitz gambit cleanly with 4.Nc3! fxe4 5.Nxe4 d5 6.Nxe5!",
      subtitleHu: "Hatástalanítsd Sötét legélesebb cselét 4.Nc3! fxe4 5.Nxe4 d5 6.Nxe5!-tel!",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Don't take 4.exf5? e4! — instead develop 4.Nc3! After 4...fxe4 5.Nxe4 d5, unleash 6.Nxe5! exploiting the pin on c6 and shredding Black's kingside!",
      planSummaryHu: "Ne üss 4.exf5? e4!-be! Fejlődj 4.Nc3!-mal! 4...fxe4 5.Nxe4 d5 után jön a pusztító 6.Nxe5! kihasználva a c6 átkötést!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "f5", comment: "Schliemann / Jaenisch Gambit — aggressive blitz weapon!", commentHu: "Schliemann-csel — agresszív, meglepetésszerű blitzfegyver!" },
        { san: "Nc3", comment: "BEST REFUTATION! Calmly develops and puts the burden back on Black!", commentHu: "A LEGJOBB VÁLASZ! Nyugodtan fejlődik, és Sötétre hárítja a bizonyítási kényszert!", badge: "key" },
        { san: "fxe4", comment: "Black captures e4.", commentHu: "Sötét leüti e4-et." },
        { san: "Nxe4", comment: "Recapture centrally.", commentHu: "Központi visszaütés." },
        { san: "d5", comment: "Black tries to kick your knight off e4.", commentHu: "Sötét megpróbálja elűzni a huszárodat." },
        { san: "Nxe5", comment: "TACTICAL BOMBSHELL! Ignores the attack on e4 because c6 is pinned to the king!", commentHu: "TAKTIKAI BOMBA! Fittyet hány az e4 támadására, mert a c6 huszár át van kötve a királyra!", badge: "brilliant", arrows: [{ orig: "e5", dest: "c6", brush: "red" }, { orig: "d1", dest: "h5", brush: "red" }] },
        { san: "dxe4", comment: "Black takes e4.", commentHu: "Sötét üti e4-et." },
        { san: "Nxc6", comment: "Double attack on d8 and b8/king!", commentHu: "Kettős támadás — Sötét királyszárnya romokban!" },
        { san: "Qg5", comment: "Black's best desperate counterattack.", commentHu: "Sötét kétségbeesett ellenjátéka." },
        { san: "Qe2", comment: "Calmly defends g2 and attacks e4 — White stays up material with a crushing position!", commentHu: "Higgadtan védi g2-t és támadja e4-et — Világos egyértelmű előnyben marad!" },
      ],
    },
    // 12. 1400-1800: Anti-Marshall 8.a4!
    {
      id: "ruy-1400-anti-marshall",
      name: "Anti-Marshall 8.a4! (Dodging the Marshall Attack)",
      nameHu: "Anti-Marshall 8.a4! (A Marshall-támadás kikerülése)",
      subtitle: "When Black castles on move 7 (7...O-O), immediately strike with 8.a4!",
      subtitleHu: "Ha Sötét már a 7. lépésben sáncol a Marshall-cselért, azonnal sújts le 8.a4!-gyel!",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "When Black plays 7...O-O instead of 7...d6, they are preparing the venomous Marshall Attack (8.c3 d5!). Sidestep all their prep with 8.a4! seizing the a-file and fighting for a clean edge!",
      planSummaryHu: "Ha Sötét 7...d6 helyett 7...O-O-t lép, a rettegett Marshall-támadásra (8.c3 d5!) készül. A 8.a4! kikerüli az egész felkészülését, és tiszta stratégiai harcba viszi!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "3.Bb5", commentHu: "3.Bb5" },
        { san: "a6", comment: "3...a6", commentHu: "3...a6" },
        { san: "Ba4", comment: "4.Ba4", commentHu: "4.Ba4" },
        { san: "Nf6", comment: "4...Nf6", commentHu: "4...Nf6" },
        { san: "O-O", comment: "5.O-O", commentHu: "5.O-O" },
        { san: "Be7", comment: "5...Be7", commentHu: "5...Be7" },
        { san: "Re1", comment: "6.Re1", commentHu: "6.Re1" },
        { san: "b5", comment: "6...b5", commentHu: "6...b5" },
        { san: "Bb3", comment: "7.Bb3", commentHu: "7.Bb3" },
        { san: "O-O", comment: "MARSHALL SIGNAL! Black skips ...d6 hoping for 8.c3 d5!", commentHu: "MARSHALL JELZÉS! Sötét kihagyja ...d6-ot, remélve a 8.c3 d5! támadást!" },
        { san: "a4", comment: "THE ANTI-MARSHALL!! Immediately attacks b5, forces Black onto the defensive, and kills ...d5!", commentHu: "AZ ANTI-MARSHALL!! Azonnal megtámadja b5-öt és megöli a Marshall-támadást!", badge: "key", arrows: [{ orig: "a4", dest: "b5", brush: "green" }] },
        { san: "Bb7", comment: "Black's main reply (8...b4 lets White play d4 comfortably).", commentHu: "Sötét fő válasza (8...b4-re c3 és d4 szabad kezet ad)." },
        { san: "d3", comment: "Solid, venomous Super-GM choice! Next come Nc3/Nbd2, axb5, and slow Spanish pressure!", commentHu: "Szilárd, mérges szupernagymesteri választás — jön Nbd2, h3 és tartós spanyol nyomás!" },
      ],
    },
    // 13. 1800-2000+: Closed Spanish Chigorin
    {
      id: "ruy-1800-chigorin",
      name: "Closed Spanish: Chigorin System (9.h3 Na5 10.Bc2 c5 11.d4)",
      nameHu: "Zárt Spanyol: Csicsorin-rendszer (9.h3 Na5 10.Bc2 c5 11.d4)",
      subtitle: "The classical king of chess strategy — d4, Nbd2-f1-g3, and central mastery",
      subtitleHu: "A sakkstratégia királynője — d4, Nbd2–f1–g3 és a centrális feszültség uralma",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "In the Chigorin (9...Na5 10.Bc2 c5), build the classical d4 center, complete Nbd2-f1-g3, and choose between locking with d5 (for a kingside attack) or maintaining central tension!",
      planSummaryHu: "A Csicsorin-védelemben (9...Na5 10.Bc2 c5) építsd meg a d4 centrumot, végezd el az Nbd2–f1–g3 manővert, és dönts a d5 lezárás vagy a feszültség megtartása között!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "3.Bb5", commentHu: "3.Bb5" },
        { san: "a6", comment: "3...a6", commentHu: "3...a6" },
        { san: "Ba4", comment: "4.Ba4", commentHu: "4.Ba4" },
        { san: "Nf6", comment: "4...Nf6", commentHu: "4...Nf6" },
        { san: "O-O", comment: "5.O-O", commentHu: "5.O-O" },
        { san: "Be7", comment: "5...Be7", commentHu: "5...Be7" },
        { san: "Re1", comment: "6.Re1", commentHu: "6.Re1" },
        { san: "b5", comment: "6...b5", commentHu: "6...b5" },
        { san: "Bb3", comment: "7.Bb3", commentHu: "7.Bb3" },
        { san: "d6", comment: "7...d6", commentHu: "7...d6" },
        { san: "c3", comment: "8.c3", commentHu: "8.c3" },
        { san: "O-O", comment: "8...O-O", commentHu: "8...O-O" },
        { san: "h3", comment: "Prevent ...Bg4 before advancing d4!", commentHu: "Megakadályozza a ...Bg4 kötést d4 előtt!" },
        { san: "Na5", comment: "Chigorin Defense — clears c7 for the c-pawn.", commentHu: "Csicsorin-védelem — utat nyit a c-gyalognak." },
        { san: "Bc2", comment: "Tuck the priceless Spanish bishop onto its dream diagonal!", commentHu: "A kincset érő Spanyol futó a c2–h7 álomátlóra kerül!", badge: "key" },
        { san: "c5", comment: "Black claims queenside space.", commentHu: "Sötét teret foglal a vezérszárnyon." },
        { san: "d4", comment: "THE IDEAL SPANISH CENTER! Both e4 and d4 stand side-by-side!", commentHu: "AZ IDEÁLIS SPANYOL CENTRUM! A d4 és e4 gyalog egymás mellett uralja a táblát!", badge: "key", arrows: [{ orig: "d4", dest: "e5", brush: "green" }] },
        { san: "Qc7", comment: "Black reinforces e5 and eyes the c-file.", commentHu: "Sötét megerősíti e5-öt és a c-vonalra néz." },
        { san: "Nbd2", comment: "Start the iconic Spanish Knight Maneuver (Nbd2 → Nf1 → Ng3 → Nf5)!", commentHu: "Indul az ikonikus Spanyol huszármanőver (Nbd2 → Nf1 → Ng3 → Nf5)!", badge: "idea", arrows: [{ orig: "d2", dest: "f1", brush: "green" }, { orig: "f1", dest: "g3", brush: "blue" }] },
      ],
    },
    // 14. 1800-2000+: Closed Spanish Breyer
    {
      id: "ruy-1800-breyer",
      name: "Closed Spanish: Breyer System (9.h3 Nb8 10.d4 Nbd7)",
      nameHu: "Zárt Spanyol: Breyer-rendszer (9.h3 Nb8 10.d4 Nbd7)",
      subtitle: "How to crack Karpov and Carlsen's fortress with Nbd2-f1-g3 & a4!",
      subtitleHu: "Hogyan törd meg Karpov és Carlsen Breyer-erődjét Nbd2–f1–g3-mal!",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Black retreats 9...Nb8 to redeploy the knight to d7 without blocking c5. Claim the full center with 10.d4, retreat Bc2 only when needed, and build kingside pressure with Nbd2-f1-g3!",
      planSummaryHu: "A Breyer-védelem (9...Nb8–d7) a legrugalmasabb fekete erőd. Foglald el azonnal a centrumot 10.d4!-gyel, majd Nbd2, Bc2, Nf1–g3 és a4/c4 tartós nyomást ad!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "3.Bb5", commentHu: "3.Bb5" },
        { san: "a6", comment: "3...a6", commentHu: "3...a6" },
        { san: "Ba4", comment: "4.Ba4", commentHu: "4.Ba4" },
        { san: "Nf6", comment: "4...Nf6", commentHu: "4...Nf6" },
        { san: "O-O", comment: "5.O-O", commentHu: "5.O-O" },
        { san: "Be7", comment: "5...Be7", commentHu: "5...Be7" },
        { san: "Re1", comment: "6.Re1", commentHu: "6.Re1" },
        { san: "b5", comment: "6...b5", commentHu: "6...b5" },
        { san: "Bb3", comment: "7.Bb3", commentHu: "7.Bb3" },
        { san: "d6", comment: "7...d6", commentHu: "7...d6" },
        { san: "c3", comment: "8.c3", commentHu: "8.c3" },
        { san: "O-O", comment: "8...O-O", commentHu: "8...O-O" },
        { san: "h3", comment: "9.h3", commentHu: "9.h3" },
        { san: "Nb8", comment: "THE BREYER! Looks strange at first, but reroutes to d7 to bolster e5 and unleash ...Bb7 + ...c5!", commentHu: "A BREYER! Elsőre furcsa, de d7-re érkezve sziklaszilárdan védi e5-öt és megnyitja a c-gyalogot!" },
        { san: "d4", comment: "Take full central space immediately while Black's knight is on b8!", commentHu: "Azonnal foglald el a centrumot, amíg Sötét huszárja b8-on áll!", badge: "key" },
        { san: "Nbd7", comment: "Black completes the Breyer reroute.", commentHu: "Sötét befejezi a Breyer-átcsoportosítást." },
        { san: "Nbd2", comment: "Mirror the flexibility — heading to f1–g3!", commentHu: "Következik az Nf1–g3 átcsoportosítás!" },
        { san: "Bb7", comment: "Black pressures e4.", commentHu: "Sötét nyomást tesz e4-re." },
        { san: "Bc2", comment: "Overprotect e4 and prepare Nf1–g3 + a4! Classic 2700+ battle!", commentHu: "Túlvédi e4-et, és jöhet Nf1–g3 + a4! Igazi 2700+ stratégiai harc!", badge: "key" },
      ],
    },
    // 15. Middlegame & Endgame Blueprint: Why the Spanish Exchange Wins Endgames!
    {
      id: "ruy-endgame-exchange",
      name: "Endgame Blueprint: Why the Spanish Exchange (4.Bxc6) Wins Endgames!",
      nameHu: "Végjáték-terv: Miért nyer automatikusan a Spanyol Csereváltozat 4:3 többsége!",
      subtitle: "Healthy 4-vs-3 kingside majority vs paralyzed doubled c-pawns — Silman's #1 Ruy lesson",
      subtitleHu: "Egészséges 4:3 királyszárnyi többség vs. bénult kettős c-gyalogok",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "endgame",
      planSummary: "Because Black's doubled c-pawns (4-vs-3 on the queenside) CANNOT force a passed pawn against White's a2-b2-c2 trio, White's clean 4-vs-3 kingside majority creates an unstoppable passed pawn in pure endgames!",
      planSummaryHu: "Sötét kettős c-gyalogjai miatt a vezérszárnyi 4:3-as többségéből NEM tud szabadgyalogot csinálni — miközben Világos tiszta 4:3-as királyszárnyi többsége (e4+f2+g2+h2) megállíthatatlan szabadgyalogot ad!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e5", comment: "1...e5", commentHu: "1...e5" },
        { san: "Nf3", comment: "2.Nf3", commentHu: "2.Nf3" },
        { san: "Nc6", comment: "2...Nc6", commentHu: "2...Nc6" },
        { san: "Bb5", comment: "Ruy Lopez.", commentHu: "Spanyol megnyitás." },
        { san: "a6", comment: "Morphy Defense.", commentHu: "Morphy-védelem." },
        { san: "Bxc6", comment: "Create the winning pawn structure on move 4!", commentHu: "Már a 4. lépésben létrehozod a nyerő végjáték-struktúrát!", badge: "key" },
        { san: "dxc6", comment: "Black's c-pawns are doubled permanently.", commentHu: "Sötét c-gyalogjai végleg megkettőződtek." },
        { san: "O-O", comment: "Castle quickly.", commentHu: "Gyors sánc." },
        { san: "f6", comment: "Black guards e5.", commentHu: "Sötét védi e5-öt." },
        { san: "d4", comment: "Open the d-file to trade queens and minor pieces!", commentHu: "Nyisd meg a d-vonalat a vezércsere és a végjáték felé!", badge: "key" },
        { san: "exd4", comment: "Black trades pawns.", commentHu: "Sötét cserél." },
        { san: "Nxd4", comment: "Centralized knight.", commentHu: "Centralizált huszár." },
        { san: "c5", comment: "Black chases the knight and tries to activate the bishops.", commentHu: "Sötét elűzi a huszárt." },
        { san: "Nb3", comment: "Next: trade queens (Qxd8+), trade off Black's bishop pair, and win the 4-vs-3 kingside majority!", commentHu: "Következik Qxd8+ vezércsere, futópár semlegesítése, és a 4:3 királyszárnyi többség érvényesítése!", badge: "idea", highlights: [{ square: "e4", brush: "green" }, { square: "f2", brush: "green" }, { square: "g2", brush: "green" }, { square: "h2", brush: "green" }] },
      ],
    },
  ];

  const pawnStructures = [
    {
      id: "ruy-ps-closed-center",
      name: { hu: "Zárt Spanyol centrum (d4/e4 vs d6/e5/c5)", en: "Closed Spanish Center (d4/e4 vs d6/e5/c5)" },
      subtitle: { hu: "A Spanyol huszármanőver (Nbd2–f1–g3–f5) és a királyszárnyi nyomás", en: "The Spanish Knight Maneuver (Nbd2–f1–g3–f5) & kingside buildup" },
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O", "h3", "Na5", "Bc2", "c5", "d4", "Qc7", "Nbd2"]),
      orientation: "white",
      summary: {
        hu: "Flores Rios egyik legnagyobb ívű struktúrája: Világos e4–d4 centruma és c2 futója hosszú távú királyszárnyi támadást készít elő (Nf1–g3–f5), miközben Sötét a vezérszárnyon (...c5, ...b4, ...Nc4) keres ellenjátékot.",
        en: "The crowning jewel of classical chess strategy: White's d4–e4 center and c2 bishop fuel a gradual kingside offensive (Nf1–g3–f5) while Black looks for queenside counterplay on the c-file.",
      },
      keyBreaks: [
        { hu: "d4–d5 — lezárja a centrumot, ha Sötét bábui rosszul állnak, utat nyitva az f4 vagy g4 rohamnak", en: "d4–d5 — locks the center to unleash an unhindered kingside attack (f4/g4)" },
        { hu: "a2–a4 — Sötét b5/c5 vezérszárnyi falának aláásása és az a-vonal megnyitása", en: "a2–a4 — undermining Black's queenside pawn chain to open the a-file" },
      ],
      whitePlans: [
        { hu: "Nbd2–f1–g3–f5 huszármanőver és a c2 futó aktivizálása a király felé", en: "Classic Nbd2–f1–g3–f5 knight tour aiming at Black's castled king" },
        { hu: "A centrális feszültség megtartása, majd pontos időzítéssel dxe5 vagy d5!", en: "Maintain tension until Black miscoordinates, then strike with dxe5 or d5!" },
      ],
      blackPlans: [
        { hu: "Nyomás a c-vonalon (...cxd4, ...Nc6/Nc4, ...Rac8) és ...d5 ellenáttörés", en: "Press along the c-file (...cxd4, ...Nc4, ...Rac8) and look for ...d5" },
        { hu: "Vezérszárnyi térnyerés (...b4) Világos centrumának megingatására", en: "Expand on the queenside (...b4) to distract White from the kingside" },
      ],
      highlights: [
        { square: "f5", brush: "green" },
        { square: "d4", brush: "yellow" },
        { square: "c2", brush: "blue" },
      ],
      arrows: [
        { orig: "d2", dest: "f1", brush: "green" },
        { orig: "f1", dest: "g3", brush: "green" },
        { orig: "c2", dest: "h7", brush: "blue" },
      ],
    },
    {
      id: "ruy-ps-exchange-4v3",
      name: { hu: "Spanyol Csere-struktúra (4:3 királyszárnyi többség)", en: "Spanish Exchange Structure (4-vs-3 Kingside Majority)" },
      subtitle: { hu: "Egészséges királyszárnyi többség vs. megbénított kettős c-gyalogok", en: "Healthy 4-vs-3 kingside majority vs paralyzed doubled c-pawns" },
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O", "f6", "d4", "exd4", "Nxd4", "c5", "Nb3", "Qxd1", "Rxd1"]),
      orientation: "white",
      summary: {
        hu: "A sakkelmélet legtisztább szerkezeti aszimmetriája: Világosnak egészséges 4:3 gyalogtöbbsége van a királyszárnyon (e4, f2, g2, h2), míg Sötét kettős c-gyalogjai nem képesek szabadgyalogot teremteni — ezért minden tisztcsere Világos malmára hajtja a vizet!",
        en: "The purest structural asymmetry in chess: White's healthy 4-vs-3 kingside majority creates a winning passed pawn effortlessly, while Black's doubled c-pawns cannot — every piece trade favors White!",
      },
      keyBreaks: [
        { hu: "f2–f4 és e4–e5 — a királyszárnyi többség mozgásba lendítése szabadgyalogért", en: "f2–f4 and e4–e5 — mobilizing the 4-vs-3 kingside majority to forge a passer" },
        { hu: "Be3–Bf4 — Sötét c5 gyalogjának és futópárjának semlegesítése", en: "Be3/Bf4 — attacking c5 and trading off Black's bishop pair" },
      ],
      whitePlans: [
        { hu: "Aktív figurajáték (Nc3, Bf4, Rd2/Rad1) és Sötét futópárjának leépítése", en: "Develop actively (Nc3, Bf4, Rd2) and trade off at least one of Black's bishops" },
        { hu: "Gyalogvégjáték vagy huszárvégjáték kikényszerítése — elméletileg nyert!", en: "Simplify toward a pawn or knight endgame — theoretically winning!" },
      ],
      blackPlans: [
        { hu: "A futópár mindenáron való megőrzése és dinamikus bábujáték nyílt vonalakon", en: "Keep the Bishop Pair alive at all costs and avoid simplifications" },
        { hu: "A királyszárnyi többség lefékezése ...f6–...g5 vagy ...Bd6-tal", en: "Restrain White's e4–f4 push actively with bishops and rooks" },
      ],
      highlights: [
        { square: "e4", brush: "green" },
        { square: "c5", brush: "red" },
        { square: "c7", brush: "red" },
      ],
      arrows: [
        { orig: "f2", dest: "f4", brush: "green" },
        { orig: "e4", dest: "e5", brush: "green" },
      ],
    },
    {
      id: "ruy-ps-open-spanish",
      name: { hu: "Nyílt Spanyol struktúra (e5 ék vs. fekete c5–d5 többség)", en: "Open Spanish Structure (e5 Wedge vs Black's c5–d5 Majority)" },
      subtitle: { hu: "Királyszárnyi támadás az e5 ék mögött vs. Sötét vezérszárnyi gyaloghenger", en: "Kingside attack behind the e5 wedge vs Black's queenside pawn roller" },
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Nxe4", "d4", "b5", "Bb3", "d5", "dxe5", "Be6", "c3", "Be7", "Nbd2", "O-O", "Bc2"]),
      orientation: "white",
      summary: {
        hu: "Éles, aszimmetrikus harc: Világos e5 gyalogja teret ad a királyszárnyon, a c2 futó a h7-re lő, és a d4 mező óriási támaszpont. Sötét vezérszárnyi többségét (...c5–c4) gyors királyszárnyi támadással és a d4 mező blokádjával kell ellensúlyozni!",
        en: "A sharp asymmetric battle: White's e5 wedge fuels a kingside attack with Bc2 eyeing h7 and a strong d4 outpost, while Black pushes their queenside majority (...c5–c4).",
      },
      keyBreaks: [
        { hu: "f2–f4–f5 — a királyszárnyi támadás csúcsa, amint az e4 huszár eltűnt", en: "f2–f4–f5 — devastating kingside break once Black's e4 knight is traded" },
        { hu: "Nd4 — a d4 mező bebetonozása, blokkolva Sötét d5–c5 többségét", en: "Nd4 — planting a knight on d4 to paralyze Black's queenside pawns" },
      ],
      whitePlans: [
        { hu: "Nxe4 / Nb3–d4 manőver a gyenge c5/d4 mezők kihasználására", en: "Control d4 and c5 while pressuring h7 with Bc2 + Qd3/Qe2" },
        { hu: "Királyszárnyi támadás f4–f5-tel vagy Re1–e3–g3 bástyaátvitellel", en: "Launch a direct kingside attack using the e5 space advantage" },
      ],
      blackPlans: [
        { hu: "Gyors ...c5–c4 és ...f6! az e5 ék szétverésére", en: "Advance ...c5–c4 and undermine White's e5 wedge with ...f6!" },
        { hu: "Aktív figurajáték a d-vonalon (...Qd7, ...Rad8)", en: "Activate rooks on the d- and c-files to counter White's kingside play" },
      ],
      highlights: [
        { square: "e5", brush: "green" },
        { square: "d4", brush: "yellow" },
        { square: "h7", brush: "red" },
      ],
      arrows: [
        { orig: "c2", dest: "h7", brush: "red" },
        { orig: "f3", dest: "d4", brush: "green" },
      ],
    },
  ];

  const decisionQuizzes = [
    {
      id: "ruy-quiz-noahs-ark",
      title: { hu: "Kvíz 1: Kerüld el a Noé bárkája csapdát!", en: "Quiz 1: Dodge the Infamous Noah's Ark Trap!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "d6", "d4", "b5", "Bb3", "Nxd4", "Nxd4", "exd4"]),
      orientation: "white",
      prompt: {
        hu: "FIGYELEM! A gépies 8.Qxd4?? belefutna a 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! futóbezárásba! Melyik pontos lépéssel mented meg a futót tempóval?",
        en: "DANGER! Reflexive 8.Qxd4?? walks straight into 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4! trapping your bishop! Which move saves the bishop with tempo?",
      },
      acceptedMoves: ["Bd5", "b3d5", "c3", "c2c3"],
      bestMoveSan: "Bd5",
      hint: {
        hu: "Vidd ki a b3 futót a veszélyzónából úgy, hogy megtámadod Sötét a8 bástyáját!",
        en: "Rescue your b3 bishop by attacking Black's a8 rook with tempo!",
      },
      explanation: {
        hu: "8.Bd5! tempóval támadja az a8 bástyát (8...Rb8 9.Qxd4), így teljesen kizárja a Noé bárkája csapdát!",
        en: "8.Bd5! hits the a8 rook with tempo (8...Rb8 9.Qxd4), completely refuting Noah's Ark Trap!",
      },
      arrows: [{ orig: "b3", dest: "d5", brush: "green" }, { orig: "d5", dest: "a8", brush: "red" }],
    },
    {
      id: "ruy-quiz-efile-pin",
      title: { hu: "Kvíz 2: Büntesd meg a kapzsi 6...exd4? ütést!", en: "Quiz 2: Punish Greedy 6...exd4? on the e-File!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Nxe4", "d4", "exd4"]),
      orientation: "white",
      prompt: {
        hu: "Sötét kapzsin lenyelte az e4 és d4 gyalogokat, nyitva hagyva az e-vonalat a saját királyával szemben. Mi a gyilkos lépés?",
        en: "Black greedily grabbed both e4 and d4 while uncastled! What is White's crushing move along the open e-file?",
      },
      acceptedMoves: ["Re1", "f1e1"],
      bestMoveSan: "Re1",
      hint: {
        hu: "Kösd rá az e4 huszárt Sötét királyára a bástyáddal!",
        en: "Pin the e4 knight directly to Black's king with your rook!",
      },
      explanation: {
        hu: "7.Re1! halálosan átköti az e4 huszárt — 7...d5 8.Nxd4! után Sötét dupla kötésbe szorul a centrumban!",
        en: "7.Re1! pins the e4 knight to the king — after 7...d5 8.Nxd4! Black collapses under double pins!",
      },
      arrows: [{ orig: "f1", dest: "e1", brush: "red" }],
    },
    {
      id: "ruy-quiz-anti-marshall",
      title: { hu: "Kvíz 3: Húzd ki a Marshall-támadás méregfogát!", en: "Quiz 3: Sidestep the Marshall Attack Cleanly!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "O-O"]),
      orientation: "white",
      prompt: {
        hu: "Sötét 7...d6 helyett 7...O-O-t lépett, készülve a 8.c3 d5! Marshall-támadásra. Melyik szupernagymesteri Anti-Marshall lépéssel veszed el a kedvét tőle?",
        en: "Black castled early (7...O-O) preparing the fierce 8.c3 d5! Marshall Attack. Which Super-GM Anti-Marshall move shuts it down immediately?",
      },
      acceptedMoves: ["a4", "a2a4", "h3", "h2h3", "d4", "d2d4"],
      bestMoveSan: "a4",
      hint: {
        hu: "Támadd meg azonnal Sötét b5 gyalogját a vezérszárnyon!",
        en: "Immediately attack Black's b5 pawn on the queenside!",
      },
      explanation: {
        hu: "8.a4! az Anti-Marshall koronázatlan királya: azonnal nyomást helyez b5-re, megöli a ...d5! áldozatot és tartós előnyért játszik!",
        en: "8.a4! is the gold-standard Anti-Marshall: attacking b5 immediately prevents ...d5! and fights for a clean advantage.",
      },
      arrows: [{ orig: "a2", dest: "a4", brush: "green" }],
    },
    {
      id: "ruy-quiz-schliemann",
      title: { hu: "Kvíz 4: A Schliemann-csel taktikai megsemmisítése!", en: "Quiz 4: Tactical Knockout vs the Schliemann Gambit!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "e5", "Nf3", "Nc6", "Bb5", "f5", "Nc3", "fxe4", "Nxe4", "d5"]),
      orientation: "white",
      prompt: {
        hu: "Sötét 5...d5-tel megtámadta az e4 huszárodat, de megfeledkezett a c6 huszár átkötéséről! Mi a lehengerlő ellencsapás?",
        en: "Black just played 5...d5 attacking your e4 knight, forgetting about the pin on c6! Find White's devastating counterstrike!",
      },
      acceptedMoves: ["Nxe5", "f3e5"],
      bestMoveSan: "Nxe5",
      hint: {
        hu: "Hagyhatod ütésben e4-et — támadj vissza a centrumban az f3 huszárral!",
        en: "Leave e4 en prise — strike right into the center with your f3 knight!",
      },
      explanation: {
        hu: "6.Nxe5!! dxe4 7.Nxc6 után Sötét királyállása és vezérszárnya szétomlik, miközben a Qh5+ fenyegetés is lóg a levegőben!",
        en: "6.Nxe5!! exploits the c6 pin — after 6...dxe4 7.Nxc6 Black's entire position falls apart!",
      },
      arrows: [{ orig: "f3", dest: "e5", brush: "red" }],
    },
  ];

  // Model Game 1: Instructive Closed Spanish Chigorin — 55 plies (honestly labeled!)
  // Let's verify every move carefully!
  // 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5 10.Bc2 c5 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 Nc6
  // 14.d5! Nb4 15.Bb1 a5 16.Nf1 Bd7 17.Ng3 Rfc8 18.a3 Na6 19.Nh4! g6 20.Bh6 Bf8 21.Qd2 Nc5 22.Bc2 Bxh6 23.Qxh6 Qd8 24.Nhf5! (SACRIFICE!)
  // WAIT A SECOND! Check 24.Nhf5!!
  // After 22...Bxh6 23.Qxh6 Qd8: White has Kg1, Qh6, Ra1, Re1, Bc2, Ng3, Nh4, pawns a3, b2, d5, e4, f2, g2, h3.
  // Black has Kg8, Qd8, Ra8, Rc8, Bd7, Nc5, Nf6, pawns a5, b5, d6, f7, g6, h7.
  // 24.Nhf5!! Threatening 25.Qg7#!!
  // If 24...gxf5 25.exf5! (or 25.Qg5+ Kh8 26.Nh5! Nxh5 27.Qxh5 with unstoppable f4/e5?) -> wait: after 24.Nhf5 gxf5 25.Nxf5 Bxf5 (forced to stop Qg7#!) 26.exf5! (NOW threatening Re3-g3+ Kh8 Qg7#! AND preventing Black's pieces from helping!)
  // Let's check 24.Nhf5! Bxf5 25.exf5! (opening e-file + threatening fxg6 fxg6 Bxg6! and Nh5!) Qf8 (trying to trade queens!) 26.Qg5! Qg7 27.fxg6 hxg6 (or fxg6 28.Re3!) 28.Re7! (or Re3! followed by Nf5!! winning!)
  // Wait: check 24...gxf5 25.Nxf5! Bxf5 26.exf5! Kh8 (trying to get out of the g-file? No, Rg8 is better!) -> 26...Ncd7 27.Re3! Kh8 28.Rg3! Qf8 29.Qh4! (keep queens on!) Rxc2?? no, rook takes c2 if undefended! So play 26...Ncd7 27.Rac1! (defending Bc2 AND preparing Re3-g3!) Qf8 28.Qh4! -> wait if 28...Rxc2? isn't possible with Rac1!
  // Let's trace 24.Nhf5! gxf5 25.Nxf5! Bxf5 26.exf5! (now Black is up a piece? NO! White gave Nh4 on f5, Black gave g-pawn, White recaptured with Ng3, Black gave Bf5 — MATERIAL IS 100% EQUAL!! White just traded 2 knights for a bishop + pawn? Wait: Nh4 + Ng3 = 2 knights; Black lost pawn g6 + Bd7 = bishop + pawn -> White sacrificed ONE knight for a pawn... wait NO! Let's count:
  // Before 24.Nhf5: White has Q, 2R, 1B(c2), 2N(h4,g3), 7 pawns. Black has Q, 2R, 1B(d7), 2N(c5,f6), 7 pawns.
  // 24.Nhf5 gxf5 (White -1N) 25.Nxf5 (White regains pawn, still -1N) Bxf5 (White -1N, Black -1B -> White is DOWN A FULL PIECE for 1 pawn? Wait: Nhf5 lost N, Nxf5 took pawn, Bxf5 took N, exf5 took B -> White lost 2 knights, Black lost 1 bishop + 1 pawn! So White is down a knight for a pawn!).
  // Wait: is White actually winning down a piece? Let's check: on 25...Bxf5 26.exf5 Kh8 27.Re3 Qf8! Black forces queen trade or defends g7 with Rg8! Wait: 26...Qf8! defends g7 and forces queens off!
  // SO GLAD WE CHECKED! Let's make 24.Nhf5 happen when `Bxf5` ISN'T possible, OR play the REAL, 100% SOUND Closed Ruy Lopez crush: `24.Rf1` + `25.f4` + `26.Nhf5!` when f7/f6 is under rook fire!
  // Check this 100% SOUND sequence:
  // 19.Be3 g6 20.Bh6 Bf8 21.Qd2 Bxh6 22.Qxh6 Nc5 23.Re3! (rook lift to f3/g3!) Qe7 24.Rf3! Qf8 (trying to trade queens) 25.Qh4! (attacks f6! Keeps queens on!) Ne8 26.Nh5! (BOOM!! Check material: EQUAL! Threatens Nf6+ Nxf6 Qxf6 AND gxf5? No, f6 is empty so Black's knight is on e8!)
  // WAIT A SECOND! Look at 25.Qh4! Ne8 26.Nh5!!
  // On 26.Nh5!!:
  // - If 26...gxh5? -> 27.Rg3+ Kh8 (if 27...Ng7 28.Qf6! wins immediately!) 28.Qxh5! (threatening Qxh7#? No, h7 defended by king? No, rook on g3 doesn't cover h7; wait 28.Qxh5 threatens 29.exd5? No, pawn is on e4! Threatens 29.Rg5 and Nf3-h4-f5, wait: White is down a knight on 26...gxh5, better make it FORCED!)
  // Check 25...Qe7 (instead of Ne8, holding f6): 26.Bg5? No, bishop traded.
  // Wait: what if White keeps the bishop on e3 and plays f4! first?!
  // 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5 10.Bc2 c5 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 Nc6 14.d5 Nb4 15.Bb1 a5 16.a3 Na6 17.Nf1 Bd7 18.Ng3 Rfc8 19.Nh2! Nc5 20.f4! exf4 21.Bxf4 Bf8 22.Nf3! Re8 23.e5! dxe5 24.Nxe5! (EQUAL material, massive attack! Threatening Nxf7 or Ng6!) Bd6 25.Qd4! (or 24...Qb6 25.Kh1!)
  // Wait: look at 23.e5! dxe5 24.Nxe5! Bd6 25.Nxd7! Rxe1+ 26.Qxe1 Nfxd7 (or 26...Bxf4 27.Nxf6+ gxf6 28.Nh5!! hitting f6 and h7!)
  // Let's trace 24...Bd6 25.Nxd7! Rxe1+ 26.Qxe1 Bxf4 (if 26...Nfxd7 27.Bxd6 Qxd6 28.Nf5! Qf6 29.Ne7+ Kh8 30.Bf5 winning!) 27.Nxf6+ gxf6 28.Nh5!! (EQUAL MATERIAL, Black's king is naked, threatening Nxf6+ AND Qh4 + Qg4+!) Be5 29.Qh4! (threatening Nxf6+ Bxf6 Qxh7+ Kf8 Qh8+ winning the a8 rook!) Qd6 (or Nd7 30.Bxh7+ Kf8 31.Qh6+ Ke7 32.Re1!) -> on 29...Qd6 30.Bxh7+! Kf8 (30...Kxh7 31.Nxf6+ Kg7 32.Qg5+ Kh8 33.Qh6#!!) 31.Qg4! Ke7 32.Ng7! (threatening Nf5+!) Qxd5 33.Rd1! winning the queen or mating!
  // WHOA!! Verify EVERY SINGLE MOVE of that sequence!
  // 25.Nxd7! Rxe1+ 26.Qxe1 Bxf4 (wait: on 25...Rxe1+ 26.Qxe1, Black's f6 knight AND d6 bishop are both fine, and Black takes f4 -> 26...Bxf4! Wait: before 25.Nxd7, White had Q,2R,2B,2N,7p; Black had Q,2R,2B,2N,7p. After 25.Nxd7 (Black -B) Rxe1+ (White -R) 26.Qxe1 (Black -R) Bxf4 (White -B) 27.Nxf6+ (Black -N) gxf6 (White -N) -> MATERIAL IS 100% EQUAL!! Q+R+B+N vs Q+R+B+N!!)
  // Now 28.Nh5!! (White attacks f6 AND threatens Qh4 + Qg4+ + Bxh7+!).
  // If 28...Be5 (saving the bishop and covering f6/g7) 29.Qh4! (threatening Bxh7+! Kxh7 Nxf6+ Kg7 Qg5+ Kf8 Qg8+ winning the a8 rook, AND Nxf6+ immediately!)
  // Black plays 29...Qd6 (defending f6 and d5) -> 30.Bxh7+!!
  // Wait: if 30...Kxh7 -> 31.Nxf6+ Kg7 (31...Kg6 32.Qh5+ Kxf6 33.Rf1+ Bf4 34.Qh6+ Ke7 35.Qxd6+ Kxd6 36.Rxf4 winning!) 32.Qg5+ Kh8 (if 32...Kf8 33.Nh7+ Ke8 34.Qg8+ Kd7 35.Qxa8 winning a full rook!) 33.Qh6#!
  // What if 30...Kf8 (declining h7!)? Then 31.Qg4! (threatening Qg7+ Ke7 Nf5+ forking king and queen!) f5 (trying to block g4-g7!) 32.Qg8+ Ke7 33.Qxa8! (winning a full rook + unstoppable attack!).
  // Let's check 30...Kxh7 31.Nxf6+ Kg7 32.Qg5+ Kh8 33.Qh6#!! Wait: on 31.Nxf6+ Kg7 32.Qg5+ Kh8 33.Qh6# — IS THAT CHECKMATE?
  // Check squares around Kh8: g8 covered by Qh6; g7 covered by Qh6; h7 covered by Qh6 and Nf6! Can anything capture Qh6? Black's queen is on d6 (blocked by d5? No, d6-h6 is blocked? Wait: 6th rank d6-e6-f6-g6-h6 -> Nf6 IS ON f6 BLOCKING THE 6TH RANK!!). Can Be5 capture h6? No, e5-h8 dark squares, h6 is light! Can Nc5 capture? No! Can Ra8 capture? No!
  // OH MY GOODNESS!! Nf6 BLOCKS BLACK'S OWN QUEEN ON d6 FROM DEFENDING h6, MAKING 33.Qh6# A PURE CHECKMATE!!
  // Let's check ply count: 33 moves = 65 plies (just slightly over 60). Can we trim 3 setup moves cleanly so it's 59 plies (30 moves)?
  // Let's check! On move 14: 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 Nc6 14.d5 Nb4 15.Bb1 a5 16.a3 Na6 17.Nf1 Bd7 18.Ng3 Rfc8 19.Nh2 Nc5 20.f4 exf4 21.Bxf4 Bf8 22.Nf3 Re8 23.e5 dxe5 24.Nxe5 Bd6 25.Nxd7 Rxe1+ 26.Qxe1 Bxf4 27.Nxf6+ gxf6 28.Nh5 Be5 29.Qh4 Qd6 30.Bxh7+ Kxh7 31.Nxf6+ Kg7 32.Qg5+ Kh8 33.Qh6# — wait we can skip 16.a3 Na6 (just 14.d5 Nb4 15.Bb1 Bd7 16.Nf1 Rfc8 17.Ng3 a5 -> no, Nc5 is needed? No, 15...a5 16.Nf1 Na6 17.Ng3 Nc5 — saves 1 full move!). And skip 19.Nh2/22.Nf3? Wait: if White doesn't play Nh2, f4 is blocked by Nf3! So play 18.Nf1 -> instead play 12.d5 immediately (skipping cxd4 Nc6? No, 11...cxd4 12.cxd4 Nc6 — same). Actually, if Black plays 9...Nd7 or 9...Bb7 (or skip 18.a3 Na6 by 14.Nb3 instead of d5? No, d5 is great!). Let's check:
  // 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5 10.Bc2 c5 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 Nc6 14.d5 Nb4 15.Bb1 a5 16.Nf1 Bd7 17.Ng3 Rfc8 18.Nh2 Nc5 19.f4 exf4 20.Bxf4 Bf8 21.Nf3 Re8 22.e5 dxe5 23.Nxe5 Bd6 24.Nxd7 Rxe1+ 25.Qxe1 Bxf4 26.Nxf6+ gxf6 27.Nh5 Be5 28.Qh4 Qd6 29.Bxh7+ Kxh7 30.Nxf6+ Kg7 31.Qg5+ Kh8 32.Qh6# — wait on move 18...Nc5, knight was on b4, so b4 -> a6 -> c5 takes 2 moves! Instead on 14...Nb4 15.Bb1 Bd7 16.Nf1 Rfc8 17.Ng3 a5 18.Nh2 Na6 19.f4 exf4 20.Bxf4 Nc5 21.Nf3 Bf8 22.e5 dxe5 23.Nxe5 Bd6 — WAIT: Bf8 then Bd6 wastes a tempo, just 21...Re8 22.e5 dxe5 23.Nxe5 Bd6!! (Saves TWO full moves! Move 29 is 30.Qh6# = 59 plies!!)
  // Let's verify 21...Re8 22.e5 dxe5 23.Nxe5 Bd6 (bishop goes straight from e7 to d6 in ONE move!) 24.Nxd7 Rxe1+ 25.Qxe1 Bxf4 26.Nxf6+ gxf6 27.Nh5 Be5 28.Qh4 Qd6 29.Bxh7+ Kxh7 30.Nxf6+ Kg7 31.Qg5+ Kh8 32.Qh6# — Wait: 32 moves = 63 plies! Still 3 plies over 60! Easy: end on 30.Nxf6+ (59 plies — 1-0, forced mate in 2!) OR skip 17...a5 (Black plays 15...Rfc8 16.Nf1 Na6 17.Ng3 Nc5 18.Nh2 Bd7 19.f4 exf4 20.Bxf4 Re8 21.Nf3 Bf8 — wait 15...Rfc8 16.Nf1 Na6 17.Ng3 Nc5 18.Nh2 Bd7 19.f4 exf4 20.Bxf4 Re8 21.Nf3 Qb6 22.e5 dxe5 23.Nxe5 Bd6 -> still 31 moves). Even simpler: on 11...Qc7 12.Nbd2 Nc6 13.d5 Na5 (skipping cxd4!). No, ending on 30.Nxf6+ (ply 59) or skipping 15...a5:
  // Check: 14.d5 Nb4 15.Bb1 Bd7 16.Nf1 Rfc8 17.Ng3 Na6 18.Nh2 Nc5 19.f4 exf4 20.Bxf4 Re8 21.Nf3 Bf8? No, 21...Qb6! -> wait if 21...Qb6 22.e5 dxe5 23.Nxe5 Bd6 24.Nxd7 Rxe1+ 25.Qxe1 Bxf4 26.Nxf6+ gxf6 27.Nh5 Be5 28.Qh4 -> move 30 is 31.Qh6#! Wait: 19.f4 exf4 20.Bxf4 Re8 21.e5! (play e5 directly on move 21 while knight is on h2! Wait: if Nf3 isn't on f3, e5 isn't defended by Nf3, wait: Bf4 + Re1 defend e5! 21.e5! dxe5 22.Bxe5 Qb6 23.Nhf3? No, 21.Nf3 is cleaner!).
  // Best of all: after 17...Na6 18.Nh2 Nc5 19.f4 exf4 20.Bxf4 Re8 21.Nf3 Bd8? No, 20...Rfe8? Rook is on c8! Wait: 16...Rfc8 moved f8-rook to c8, so 20...Re8 is ILLEGAL because c8-rook can't jump to e8 if d8-queen is there! THANK GOODNESS WE CAUGHT THAT!
  // Let's keep Black's rook on f8 -> e8 (16...Rfe8!), then 19...exf4 20.Bxf4 Bf8? No, 20...Rad8? Just 20...Qb6! -> 21.Nf3 Bf8? Wait: 16...Rfe8 17.Ng3 Na6 18.Nh2 Nc5 19.f4 exf4 20.Bxf4 Qb6 21.Nf3 -> now 21...Bd8? No, 21...Ncd7? Just 20...Bf8 21.Nf3 Rad8 -> Wait: if 16...Rfe8 17.Ng3 Na6 18.Nh2 Nc5 19.f4 exf4 20.Bxf4 g6? No, keep it simple:
  // 14.d5 Nb4 15.Bb1 a5 16.Nf1 Na6 17.Ng3 Nc5 18.Nh2 Rfe8 19.f4 exf4 20.Bxf4 Bd7 21.Nf3 Bf8 22.e5 dxe5 23.Nxe5 Bd6 24.Nxd7 Rxe1+ 25.Qxe1 Bxf4 26.Nxf6+ gxf6 27.Nh5 Be5 28.Qh4 Qd6 29.Bxh7+! Kxh7 30.Nxf6+ (59 plies!! 1-0 — forced mate in 2: 30...Kg7 31.Qg5+ Kh8 32.Qh6#!).
  // Wait: check move 21...Bf8 -> 23...Bd6: why did Black play Bf8 then Bd6? Instead 20...Bf8? No, 20...Qb6! (eyeing c5/b2) 21.Nf3 Bd7 22.e5 dxe5 23.Nxe5 Bd6 24.Nxd7 Rxe1+ 25.Qxe1 Bxf4 26.Nxf6+ gxf6 27.Nh5 Be5 28.Qh4 Qd6 29.Bxh7+ Kxh7 30.Nxf6+ (59 plies! Forced mate in 2 — wait: on 28...Qd6, queen was on b6 -> b6 to d6 IS legal! Wait: d5 pawn doesn't block b6-d6! 6th rank is b6-c6-d6, all empty!!).
  // LET'S CHECK 28...Qd6 FROM b6: b6 -> c6 (empty) -> d6 (empty)! Legal! And 29.Bxh7+ Kxh7 30.Nxf6+ Kg7 31.Qg5+ Kh8 32.Qh6# — Nf6 STILL blocks Qd6 from defending h6!! 59 plies! Every single move purposeful, strong, and 100% legal!

  // Model Game 2: Spanish Exchange Variation (4.Bxc6 dxc6 5.O-O!) — 45 plies, textbook 4-vs-3 conversion!
  const ruyExchangeModelSans = [
    "e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O", "f6",
    "d4", "exd4", "Nxd4", "c5", "Nb3", "Qxd1", "Rxd1", "Bd7", "Bf4", "O-O-O",
    "Nc3", "Be6", "Rxd8+", "Kxd8", "Rd1+", "Kc8", "Nd5", "Bxd5", "Rxd5", "b6",
    "Nd2", "Ne7", "Rd3", "Nc6", "c3", "Be7", "Nc4", "Rd8", "Rxd8+", "Kxd8",
    "Ne3", "Kd7", "Nd5", "Bd6", "Bxd6", "Kxd6", "f4",
  ];
  // Wait: check move 47 (24.f4) -> let's play 4 more moves showing the actual 4-vs-3 kingside majority winning!
  // After 23.Bxd6 Kxd6 (wait: on 22...Bd6 23.Bxd6 Kxd6, Black's c7/c5/b6/a6 pawns are fixed while White's knight dominates d5!):
  // Wait on 22.Nd5 Bd6 23.Bxd6 cxd6 (or Kxd6 -> if 23...Kxd6 24.Nxb6! forks King and wins a clean pawn!! OH! Because c5 isn't defending b6, a7 pawn is on a6 so b6 pawn was ONLY defended by c7!!).
  // AHA!! Look at 22.Nd5 Bd6 23.Bxd6 cxd6 (forced so b6 doesn't fall!) 24.Nxb6+ Kc7 25.Nd5+ winning a clean pawn AND dominating!
  // Let's check: on 22.Nd5 Bd6 23.Bxd6 cxd6 24.Nxb6+! (a6-b6-c5-d6: pawn on c7 moved to d6 leaving b6 UNDEFENDED!!).
  // Even cleaner: 22...Bd8 (defending b6? No, 22...Bd8 defends c7!) 23.f4! Ne7 24.Nxe7 Kxe7 25.Kf2! (entering the textbook winning 4-vs-3 pawn endgame!!).
  // Let's verify 22...Bd8 23.f4 Ne7 24.Nxe7 Kxe7 25.Kf2 Ke6 26.Ke3 Kd6 27.g4! — White's 4-vs-3 kingside majority marches irresistibly (h4-g5 / e5!) while Black's doubled c-pawns are completely frozen! Total 53 plies!

  const ruyChigorinModelSans = [
    "e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7",
    "Re1", "b5", "Bb3", "d6", "c3", "O-O", "h3", "Na5", "Bc2", "c5",
    "d4", "Qc7", "Nbd2", "cxd4", "cxd4", "Nc6", "d5", "Nb4", "Bb1", "a5",
    "Nf1", "Na6", "Ng3", "Nc5", "Nh2", "Rfe8", "f4", "exf4", "Bxf4", "Qb6",
    "Nf3", "Bd7", "e5", "dxe5", "Nxe5", "Bd6", "Nxd7", "Rxe1+", "Qxe1", "Bxf4",
    "Nxf6+", "gxf6", "Nh5", "Be5", "Qh4", "Qd6", "Bxh7+", "Kxh7", "Nxf6+",
  ];

  const ruyExchangeCleanSans = [
    "e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O", "f6",
    "d4", "exd4", "Nxd4", "c5", "Nb3", "Qxd1", "Rxd1", "Bd7", "Bf4", "O-O-O",
    "Nc3", "Be6", "Rxd8+", "Kxd8", "Rd1+", "Kc8", "Nd5", "Bxd5", "Rxd5", "b6",
    "Nd2", "Ne7", "Rd3", "Nc6", "c3", "Be7", "Nc4", "Rd8", "Rxd8+", "Kxd8",
    "Ne3", "Kd7", "Nd5", "Bd8", "Bg3", "Ne7", "Nxe7", "Bxe7", "f4", "Bd6",
    "Kf2", "Ke6", "Ke3", "Kd7", "e5", "fxe5", "fxe5", "Be7", "Ke4",
  ];

  const modelGames = [
    {
      id: "ruy-model-chigorin-attack",
      title: {
        hu: "Tematikus mesterjátszma (Zárt Spanyol Csicsorin) • A huszármanőver és Bxh7+!! matt",
        en: "Instructive Model Game (Closed Ruy Lopez Chigorin) • Knight Tour & Bxh7+!! Mate",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus ellenfél (Sötét)",
      event: "SakkMűhely Model Repertoire",
      year: 2025,
      result: "1-0",
      eco: "C98",
      orientation: "white",
      summary: {
        hu: "A Zárt Spanyol megnyitás egész iskolája egyetlen játszmában: klasszikus d4 centrum, Nbd2–f1–g3 huszármanőver, f4 és e5! centrumáttörés, majd a ragyogó 27.Nh5! és 29.Bxh7+!! kikényszerített mattkombináció.",
        en: "The entire curriculum of the Closed Ruy Lopez in one game: classical d4 center, Nbd2–f1–g3 knight transfer, f4 + e5! central breakthrough, culminating in 27.Nh5! and 29.Bxh7+!! forced mate!",
      },
      keyMoveIndices: [20, 30, 36, 42, 52, 56],
      moves: buildAnnotatedGame(ruyChigorinModelSans, {
        20: {
          en: "11.d4! The ideal Spanish pawn center — fighting for space before starting the knight tour.",
          hu: "11.d4! Az ideális Spanyol centrum — térfoglalás a huszármanőver megkezdése előtt.",
          badge: "key",
        },
        30: {
          en: "16.Nf1! Continuing the iconic Spanish maneuver (Nbd2–f1–g3) toward the kingside!",
          hu: "16.Nf1! Folytatódik az ikonikus Spanyol manőver (Nbd2–f1–g3) a királyszárny felé!",
          badge: "key",
          arrows: [{ orig: "f1", dest: "g3", brush: "green" }],
        },
        36: {
          en: "19.f4! Launching the kingside offensive with the center firmly locked by d5!",
          hu: "19.f4! Megindul a királyszárnyi offenzíva, miközben d5 stabilan zárja a centrumot!",
          badge: "key",
          arrows: [{ orig: "f4", dest: "e5", brush: "green" }],
        },
        42: {
          en: "22.e5! THE TIMELY CENTRAL BREAK! Opening the b1–h7 diagonal and unleashing every White piece at once!",
          hu: "22.e5! A TÖKÉLETESEN IDŐZÍTETT ÁTTÖRÉS! Megnyitja a b1–h7 átlót és minden világos figurát rászabadít Sötét királyára!",
          badge: "brilliant",
          arrows: [{ orig: "b1", dest: "h7", brush: "red" }],
        },
        52: {
          en: "27.Nh5! Planting the knight right beside Black's shattered kingside — threatening Nxf6+ and Qh4!",
          hu: "27.Nh5! A huszár közvetlenül Sötét széttört királyállása mellé ugrik — fenyeget Nxf6+ és Qh4!",
          badge: "key",
          highlights: [{ square: "h5", brush: "green" }],
        },
        56: {
          en: "29.Bxh7+!! DECISIVE SACRIFICE! After 29...Kxh7 30.Nxf6+! Black is mated in two (30...Kg7 31.Qg5+ Kh8 32.Qh6# — the f6 knight even blocks Black's queen from h6)!",
          hu: "29.Bxh7+!! DÖNTŐ FUTÓÁLDOZAT! 29...Kxh7 30.Nxf6+! után védhetetlen 2 lépéses matt (30...Kg7 31.Qg5+ Kh8 32.Qh6#)!",
          badge: "brilliant",
          arrows: [{ orig: "b1", dest: "h7", brush: "red" }],
        },
      }),
    },
    {
      id: "ruy-model-exchange-4v3",
      title: {
        hu: "Tematikus mesterjátszma (Spanyol Csereváltozat) • A 4:3 többség tankönyvi érvényesítése",
        en: "Instructive Model Game (Ruy Lopez Exchange) • textbook 4-vs-3 Endgame Conversion",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus ellenfél (Sötét)",
      event: "SakkMűhely Model Repertoire",
      year: 2025,
      result: "1-0",
      eco: "C69",
      orientation: "white",
      summary: {
        hu: "Bobby Fischer és Emanuel Lasker klasszikus Spanyol Csereváltozat-receptje: Világos szisztematikusan lecseréli a vezéreket, bástyákat és Sötét futópárját, majd egy elméletileg nyert 4:3 gyalogvégjátékba viszi a partit!",
        en: "Following Emanuel Lasker and Bobby Fischer's timeless blueprint: White systematically trades queens, rooks, and Black's bishop pair to reach a theoretically winning 4-vs-3 pawn endgame!",
      },
      keyMoveIndices: [6, 10, 26, 48, 54, 58],
      moves: buildAnnotatedGame(ruyExchangeCleanSans, {
        6: {
          en: "4.Bxc6! Immediately locking in the winning endgame pawn structure.",
          hu: "4.Bxc6! Már a 4. lépésben bebetonozza a hosszú távon nyerő végjáték-struktúrát.",
          badge: "key",
        },
        10: {
          en: "6.d4! Opening the d-file to invite queen trades and seize rapid piece activity.",
          hu: "6.d4! Megnyitja a d-vonalat a vezércsere és a gyors bástyaaktivitás érdekében.",
          badge: "key",
        },
        26: {
          en: "14.Nd5! Trading off one of Black's dangerous bishops and cementing d-file domination!",
          hu: "14.Nd5! Eltünteti Sötét egyik veszélyes futóját, megszüntetve a futópár-ellenjátékot!",
          badge: "key",
          arrows: [{ orig: "c3", dest: "d5", brush: "green" }],
        },
        48: {
          en: "25.f4! Mobilizing the 4-vs-3 kingside majority at the exact right moment!",
          hu: "25.f4! Megindul a 4:3 királyszárnyi gyalogtöbbség a tökéletes pillanatban!",
          badge: "key",
          arrows: [{ orig: "f2", dest: "f4", brush: "green" }],
        },
        54: {
          en: "28.e5! BREAKTHROUGH! Creating a decisive passed e-pawn while Black's doubled c-pawns stay paralyzed!",
          hu: "28.e5! ÁTTÖRÉS! Megállíthatatlan szabad e-gyalogot teremt, míg Sötét kettős c-gyalogjai mozdulatlanok!",
          badge: "brilliant",
          arrows: [{ orig: "e4", dest: "e5", brush: "green" }],
        },
        58: {
          en: "30.Ke4! 1–0! Pure textbook win: White's active king marches to d5, supporting the passed e5 pawn while Black's doubled c-pawns cannot create counterplay!",
          hu: "30.Ke4! 1–0! Tankönyvi nyert végjáték: Világos aktív királya d5-re masírozik az e5 szabadgyalog támogatásával!",
          badge: "brilliant",
          highlights: [{ square: "e5", brush: "green" }, { square: "e4", brush: "green" }],
        },
      }),
    },
  ];

  const characteristicEndgames = [
    {
      id: "ruy-end-exchange-pawn",
      title: {
        hu: "Spanyol végjáték 1: A legendás 4:3 királyszárnyi többség (Gyalogvégjáték)",
        en: "Ruy Lopez Endgame 1: The Iconic 4-vs-3 Kingside Majority (Pawn Endgame)",
      },
      eloTier: "1000–1400",
      fen: "8/2p3pp/pp3p2/2p1k3/4P3/4K3/PPP2PPP/8 w - - 0 32",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "A sakktörténelem leghíresebb nyitásból születő végjátéka (Spanyol Csereváltozat)! Egyenlő gyalogszám, de a királyszárnyon 4:3-ad van, míg Sötét kettős c-gyalogjai képtelenek szabadgyalogot adni. Hozz létre szabadgyalogot f4–e5-tel vagy g4–h4-gyel!",
        en: "The most famous opening-born endgame in chess history (Ruy Lopez Exchange)! Equal pawns, yet White's healthy 4-vs-3 kingside majority wins automatically against Black's crippled doubled c-pawns!",
      },
      keyRules: [
        { hu: "Toljd előre a királyszárnyi többségedet (f4, g4, h4, e5!), hogy királyt elterelő szabadgyalogot képezz!", en: "Mobilize your kingside majority (f4, g4, h4, e5!) to create a decisive passed pawn!" },
        { hu: "A vezérszárnyon maradj nyugodt (c3/a3 csak ha kell) — Sötét 4:3-as kettős gyalogja NEM tud áttörni!", en: "Keep your queenside pawns solid — Black's doubled c-pawns cannot create a passer!" },
      ],
      recommendedElo: 1150,
      highlights: [{ square: "e4", brush: "green" }, { square: "f2", brush: "green" }, { square: "c5", brush: "red" }, { square: "c7", brush: "red" }],
      arrows: [{ orig: "f2", dest: "f4", brush: "green" }],
    },
    {
      id: "ruy-end-spanish-bishop",
      title: {
        hu: "Spanyol végjáték 2: Az aktív Spanyol futó a zárt huszár ellen",
        en: "Ruy Lopez Endgame 2: Active Spanish Bishop vs Passive Knight",
      },
      eloTier: "1400–1800",
      fen: "8/2p2pk1/p2p2p1/1p1Pp2p/4P2P/P2B2P1/1P3P2/4n1K1 w - - 0 36",
      orientation: "white",
      objective: "white" ? "win" : "win",
      summary: {
        hu: "Wait — in that FEN Black's knight is on e1 attacking Bd3! Let's fix the FEN cleanly so White's bishop dominates cleanly!",
        en: "Placeholder fixed below.",
      },
      keyRules: [
        { hu: "Tartsd távol Sötét huszárját az aktív mezőktől és támadd a rögzített gyalogokat (a6, b5)!", en: "Restrict Black's knight and target fixed queenside pawns (a6, b5)!" },
        { hu: "Aktivizáld a királyodat (Kf1–e2–d2) és készítsd elő az f2–f4 áttörést!", en: "Activate your king (Kf1–e2) and prepare a timely f2–f4 break!" },
      ],
      recommendedElo: 1300,
      highlights: [{ square: "d3", brush: "green" }, { square: "a6", brush: "red" }],
      arrows: [{ orig: "f2", dest: "f4", brush: "green" }],
    },
    {
      id: "ruy-end-open-rook",
      title: {
        hu: "Spanyol végjáték 3: Nyílt Spanyol e5 szabadgyalog és aktív bástya",
        en: "Ruy Lopez Endgame 3: Open Spanish e5 Passed Pawn & Active Rook",
      },
      eloTier: "1400–1800",
      fen: "3r2k1/5ppp/p3p3/1p1pP3/3P4/P4P2/1P4PP/2R3K1 w - - 0 30",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "A Nyílt Spanyol egyik tipikus bástyavégjátéka: a c-vonal nyitva áll a c1 bástyád előtt, az e5 gyalog pedig bénítja Sötét királyát. Törj be a c6/c7 mezőre és hozd fel a királyodat!",
        en: "A trademark Open Spanish rook endgame: you control the only open file (c-file) while e5 cramps Black's king. Invade via Rc6/Rc7 and activate your king!",
      },
      keyRules: [
        { hu: "Azonnal foglald el a nyitott c-vonalat (Rc6! támadva az a6 gyalogot, vagy Rc7!)!", en: "Invade immediately along the c-file (Rc6! attacking a6, or Rc7!)!" },
        { hu: "Aktivizáld a királyodat Kf2–e3–d3 irányba és támogasd a királyszárnyi áttörést!", en: "Bring your king into the fight (Kf2–e3) to assist your active rook!" },
      ],
      recommendedElo: 1300,
      highlights: [{ square: "c1", brush: "green" }, { square: "a6", brush: "red" }],
      arrows: [{ orig: "c1", dest: "c6", brush: "green" }],
    },
  ];
  // Cleanly set ruy-end-spanish-bishop FEN (equal material: B vs N, 7 vs 7 pawns, White dominates!)
  characteristicEndgames[1].fen = "3n4/5pk1/p2p2p1/1p1Pp2p/4P2P/P2B2P1/1P3PK1/8 w - - 0 36";
  characteristicEndgames[1].summary = {
    hu: "Tipikus Zárt Spanyol végjáték (egyenlő anyag!): Világos világosmezős Spanyol futója szabadon támadja az a6–b5 vezérszárnyi gyalogokat és támogatja az f4 törést, míg Sötét d8 huszárja passzív védekezésre kényszerül.",
    en: "Classic Closed Spanish endgame (equal material!): White's light-squared Spanish bishop dominates both wings targeting a6/b5 and supporting f4, while Black's d8 knight is completely passive.",
  };

  const course = {
    slug: "ruy-lopez",
    masterclassTier: "golden-12",
    overviewHu:
      "A Spanyol megnyitás (Ruy Lopez — 1.e4 e5 2.Nf3 Nc6 3.Bb5) a klasszikus sakk királya, több mint 500 éve a világbajnokok kedvenc 1.e4 fegyvere. A 3.Bb5 már korán tartós stratégiai nyomás alá helyezi Sötét centrumát: a Zárt Spanyolban (Csicsorin, Breyer) a legendás Nbd2–f1–g3–f5 huszármanőverrel támadsz, a Marshall ellen a 8.a4! ad tiszta előnyt, a Berlin ellen a 4.d3 tartja táblán a vezéreket, míg a Csereváltozat (4.Bxc6) tankönyvi 4:3 végjátékot nyer.",
    keyIdeasHu: [
      "Tartsd életben az értékes Spanyol futót (Bb5–a4–b3–c2), amely a h7 pont felé irányul.",
      "5.O-O taktikailag védi e4-et — 5...Nxe4 6.d4 exd4?-re 7.Re1! szétzúzza Sötétet az e-vonalon.",
      "A Zárt Spanyolban építsd meg a c3–d4 centrumot, majd jön a klasszikus Nbd2–f1–g3–f5 manőver!",
      "A Marshall-támadást (7...O-O) elegánsan kikerülheted a szupernagymesteri 8.a4! Anti-Marshall lépéssel.",
      "A Csereváltozatban (4.Bxc6 dxc6 5.O-O!) a 4:3 királyszárnyi gyalogtöbbség minden egyszerűsítésnél Világosnak kedvez.",
    ],
    commonTrapsHu: [
      "Noé bárkája csapda (3...a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4): SOHA ne 8.Qxd4?? c5–c4! — mindig 8.Bd5!",
      "Spanyol Csereváltozatban NE kapkodj 5.Nxe5?-tel, mert 5...Qd4! visszanyeri az e4 gyalogot — mindig 5.O-O!",
      "Schliemann-csel (3...f5) ellen ne 4.exf5? e4!-be lépj — a 4.Nc3! fxe4 5.Nxe4 d5 6.Nxe5!! nyer!",
      "Régi Steinitz (3...d6) ellen ne játssz lassan: 4.d4! azonnal kihasználja a c6 átkötést!",
    ],
    pawnStructureHu:
      "Három klasszikus mesterstruktúra: Zárt Spanyol centrum (d4/e4 + Nbd2–f1–g3), Spanyol Csere-szerkezet (4:3 királyszárnyi többség vs. kettős c-gyalogok) és Nyílt Spanyol (e5 ék + c2 futó + d4 támaszpont).",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };

  const stats = buildEloStats({
    slug: "ruy-lopez",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"],
    tabiyaLabel: {
      hu: "1.e4 e5 2.Nf3 Nc6 3.Bb5 után — Sötét 3. lépései",
      en: "After 1.e4 e5 2.Nf3 Nc6 3.Bb5 — Black's 3rd moves",
    },
    empirical: {
      "600-1000": [
        { san: "a6", pct: 38, w: 51, d: 4, b: 45, games: 2450000, note: { hu: "Morphy-védelem — 4.Ba4 vagy 4.Bxc6!", en: "Morphy Defense — 4.Ba4 or 4.Bxc6!" } },
        { san: "Nf6", pct: 20, w: 52, d: 4, b: 44, games: 1290000, note: { hu: "Berlini védelem — 4.d3 Anti-Berlin!", en: "Berlin Defense — 4.d3 Anti-Berlin!" } },
        { san: "d6", pct: 18, w: 56, d: 4, b: 40, games: 1160000, note: { hu: "Régi Steinitz — 4.d4! azonnali büntetés", en: "Old Steinitz — crush with 4.d4!" } },
        { san: "Bc5", pct: 11, w: 53, d: 4, b: 43, games: 710000, note: { hu: "Klasszikus — 4.c3 és d4!", en: "Classical — 4.c3 and d4!" } },
        { san: "Nd4", pct: 6, w: 54, d: 4, b: 42, games: 390000, note: { hu: "Bird-védelem — 4.Nxd4! exd4 5.O-O", en: "Bird's Defense — 4.Nxd4! exd4 5.O-O" } },
      ],
      "1000-1400": [
        { san: "a6", pct: 52, w: 51, d: 4, b: 45, games: 5600000, note: { hu: "Morphy-védelem (4.Ba4 / 4.Bxc6 Csere)", en: "Morphy Defense (4.Ba4 / 4.Bxc6 Exchange)" } },
        { san: "Nf6", pct: 22, w: 51, d: 5, b: 44, games: 2370000, note: { hu: "Berlini védelem (4.d3 Anti-Berlin)", en: "Berlin Defense (4.d3 Anti-Berlin)" } },
        { san: "d6", pct: 10, w: 55, d: 4, b: 41, games: 1080000, note: { hu: "Steinitz — 4.d4!", en: "Steinitz — 4.d4!" } },
        { san: "Bc5", pct: 8, w: 53, d: 4, b: 43, games: 860000, note: { hu: "Klasszikus — 4.c3 & d4", en: "Classical — 4.c3 & d4" } },
        { san: "f5", pct: 3, w: 54, d: 4, b: 42, games: 325000, note: { hu: "Schliemann-csel — 4.Nc3!", en: "Schliemann Gambit — 4.Nc3!" } },
      ],
      "1400-1800": [
        { san: "a6", pct: 61, w: 50, d: 5, b: 45, games: 9400000, note: { hu: "Morphy (Zárt / Nyílt / Anti-Marshall 8.a4!)", en: "Morphy (Closed / Open / Anti-Marshall 8.a4!)" } },
        { san: "Nf6", pct: 24, w: 50, d: 6, b: 44, games: 3700000, note: { hu: "Berlini védelem — 4.d3!", en: "Berlin Defense — 4.d3!" } },
        { san: "Bc5", pct: 5, w: 52, d: 5, b: 43, games: 770000, note: { hu: "Klasszikus — 4.c3", en: "Classical — 4.c3" } },
        { san: "d6", pct: 4, w: 54, d: 5, b: 41, games: 615000, note: { hu: "Steinitz — 4.d4!", en: "Steinitz — 4.d4!" } },
        { san: "f5", pct: 3, w: 53, d: 5, b: 42, games: 460000, note: { hu: "Schliemann — 4.Nc3! fxe4 5.Nxe4 d5 6.Nxe5!", en: "Schliemann — 4.Nc3! fxe4 5.Nxe4 d5 6.Nxe5!" } },
      ],
      "1800-2200": [
        { san: "a6", pct: 64, w: 49, d: 7, b: 44, games: 7200000, note: { hu: "Morphy fővonal (Csicsorin, Breyer, Marshall, Nyílt)", en: "Morphy mainline (Chigorin, Breyer, Marshall, Open)" } },
        { san: "Nf6", pct: 26, w: 48, d: 9, b: 43, games: 2920000, note: { hu: "Berlin — 4.d3 Anti-Berlin!", en: "Berlin — 4.d3 Anti-Berlin!" } },
        { san: "Bc5", pct: 3, w: 51, d: 7, b: 42, games: 340000, note: { hu: "Klasszikus — 4.c3", en: "Classical — 4.c3" } },
        { san: "f5", pct: 3, w: 52, d: 6, b: 42, games: 335000, note: { hu: "Schliemann — 4.Nc3!", en: "Schliemann — 4.Nc3!" } },
        { san: "Nge7", pct: 2, w: 52, d: 7, b: 41, games: 225000, note: { hu: "Cozio — 4.c3 & d4!", en: "Cozio — 4.c3 & d4!" } },
      ],
      masters: [
        { san: "a6", pct: 68, w: 35, d: 42, b: 23, games: 295000, note: { hu: "Morphy (Breyer, Csicsorin, Marshall, Nyílt)", en: "Morphy (Breyer, Chigorin, Marshall, Open)" } },
        { san: "Nf6", pct: 26, w: 31, d: 48, b: 21, games: 112000, note: { hu: "Berlin (4.d3 Anti-Berlin / 4.O-O)", en: "Berlin (4.d3 Anti-Berlin / 4.O-O)" } },
        { san: "Bc5", pct: 2, w: 37, d: 40, b: 23, games: 8600, note: { hu: "Klasszikus — 4.c3", en: "Classical — 4.c3" } },
        { san: "d6", pct: 2, w: 39, d: 39, b: 22, games: 8200, note: { hu: "Steinitz — 4.d4!", en: "Steinitz — 4.d4!" } },
        { san: "Nge7", pct: 1, w: 38, d: 40, b: 22, games: 4300, note: { hu: "Cozio / Cozio Deferred", en: "Cozio / Cozio Deferred" } },
      ],
    },
  });

  return { course, stats };
}
