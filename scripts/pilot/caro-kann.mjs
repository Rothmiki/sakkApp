import { Chess } from "chess.js";

function fenAfter(sans) {
  const c = new Chess();
  for (const s of sans) {
    const m = c.move(s);
    if (!m) throw new Error(`Illegal fenAfter move "${s}" in sequence: ${sans.join(" ")}`);
  }
  return c.fen();
}

function buildAnnotatedGame(pgnMoves, customNotes) {
  const c = new Chess();
  return pgnMoves.map((san, idx) => {
    const res = c.move(san);
    if (!res) throw new Error(`Illegal model game move #${idx + 1}: ${san}`);
    const note = customNotes[idx];
    if (note) {
      return {
        san: res.san,
        comment: note.en,
        commentHu: note.hu,
        badge: note.badge,
        arrows: note.arrows,
        highlights: note.highlights,
      };
    }
    const moveNo = Math.floor(idx / 2) + 1;
    const isWhite = idx % 2 === 0;
    return {
      san: res.san,
      comment: isWhite
        ? `Move ${moveNo}: White plays ${res.san}, continuing the battle for space and piece coordination.`
        : `Move ${moveNo}...: Black answers ${res.san}, maintaining active counterplay and solid structure.`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, folytatva a harcot a térért és a figurák együttműködéséért.`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, tartva az aktív ellenjátékot és a stabil gyalogszerkezetet.`,
    };
  });
}

export function buildCaroKannGolden() {
  const lines = [
    // 1. 600-1000 Hillbilly
    {
      id: "ck-600-hillbilly",
      name: "vs 2.Bc4 Hillbilly / Bishop Attack",
      nameHu: "2.Bc4 Hillbilly / Futó támadás ellen",
      subtitle: "Punish the #1 600–1000 amateur move instantly with 2...d5!",
      subtitleHu: "A 600–1000-es sáv leggyakoribb hibájának azonnali büntetése 2...d5!-tel",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "White copies an Italian setup blindly, ignoring c6. Push 2...d5! attacking the c4 bishop with tempo and seize a huge center.",
      planSummaryHu: "Világos vakon az Olasz nyitást másolja, figyelmen kívül hagyva a c6 gyalogot. A 2...d5! lépéssel azonnal tempót nyersz a c4 futón és átveszed a centrumot.",
      moves: [
        { san: "e4", comment: "White opens with the king pawn.", commentHu: "Világos a királygyaloggal nyit." },
        { san: "c6", comment: "The Caro-Kann Defense! Prepare a rock-solid ...d5 strike without blocking your c8 bishop.", commentHu: "Caro-Kann védelem! Előkészíted a sziklaszilárd ...d5 áttörést anélkül, hogy bezárnád a c8 futót." },
        { san: "Bc4", comment: "Very common between 600–1000 Elo! White dreams of Scholar's Mate or Italian ideas.", commentHu: "Rendkívül gyakori 600–1000 Élő között — Világos az Olasz nyitást vagy susztermattot játszik rutinból." },
        { san: "d5", comment: "SMASH THE CENTER! Attack both e4 and the c4 bishop with free tempo!", commentHu: "TÖRD ÁT A CENTRUMOT! Egyszerre támadod az e4 gyalogot és a c4 futót ingyen tempóval!", badge: "key", arrows: [{ orig: "d5", dest: "c4", brush: "red" }, { orig: "d5", dest: "e4", brush: "green" }] },
        { san: "exd5", comment: "White captures.", commentHu: "Világos üt." },
        { san: "cxd5", comment: "Recapture with the c-pawn — hitting the bishop AGAIN and seizing total central control!", commentHu: "A c-gyaloggal ütsz vissza: újra támadod a futót, és teljes kontrollt szerzel a centrumban!", badge: "key", arrows: [{ orig: "d5", dest: "c4", brush: "red" }] },
        { san: "Bb3", comment: "White retreats awkwardly.", commentHu: "Világos visszavonul a b3 mezőre." },
        { san: "Nc6", comment: "Develop toward the center and prepare ...Nf6, ...Bf5/Bg4, and ...e6.", commentHu: "Fejlődsz a centrum felé — jön ...Nf6, ...Bf5/Bg4 és ...e6." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos huszárt fejleszt." },
        { san: "Nf6", comment: "Smooth development. Black already stands clearly better on move 5!", commentHu: "Gördülékeny fejlődés — Sötét már az 5. lépésben jobban áll!" },
      ],
    },
    // 2. 600-1000 Early Queen
    {
      id: "ck-600-wayward-queen",
      name: "vs 2.Qh5?! Early Queen Raid",
      nameHu: "2.Qh5?! Korai vezérkaland ellen",
      subtitle: "Punish Scholar's Mate lovers cleanly with 2...d5! and 3...Nf6!",
      subtitleHu: "Büntesd meg tisztán a korai vezértámadást 2...d5!-tel és 3...Nf6!-tal",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "trap",
      planSummary: "Since 1...c6 leaves zero weaknesses on e5 or f7, 2.Qh5 does nothing! Strike 2...d5! immediately, kick the queen with 3...Nf6! BEFORE recapturing on d5, and enjoy a massive development lead.",
      planSummaryHu: "Mivel 1...c6 után sem az e5, sem az f7 mező nincs veszélyben, a 2.Qh5?! üres fenyegetés! Támadd meg azonnal a centrumot 2...d5!-tel, majd üsd el tempóval a vezért 3...Nf6!-tal a visszavétel előtt — Sötét hatalmas fejlődési előnyt szerez!",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel kezd." },
        { san: "c6", comment: "Caro-Kann Defense — rock solid with no e5 target.", commentHu: "Caro-Kann védelem — sziklaszilárd, nincs támadható e5 gyalog." },
        { san: "Qh5", comment: "Amateur Scholar's Mate attempt hoping for cheap f7 tricks.", commentHu: "Amatőr susztermatt-próbálkozás az f7 mező ellen." },
        { san: "d5", comment: "STRIKE THE CENTER! Ignore the queen completely and attack e4 — White has zero threats on f7!", commentHu: "TÁMADD A CENTRUMOT! Ne foglalkozz a vezérrel, üsd meg azonnal e4-et — Világosnak semmilyen fenyegetése nincs f7-en!", badge: "key", arrows: [{ orig: "d5", dest: "e4", brush: "green" }] },
        { san: "exd5", comment: "White captures on d5.", commentHu: "Világos üt d5-ön." },
        { san: "Nf6", comment: "IN-BETWEEN MOVE! Kick the queen with tempo BEFORE recapturing on d5! White's queen is chased right back!", commentHu: "KÖZBEÉKELT LÉPÉS! Előbb tempóval elűzöd a vezért, és csak utána veszed vissza a d5 gyalogot!", badge: "brilliant", arrows: [{ orig: "f6", dest: "h5", brush: "red" }] },
        { san: "Qd1", comment: "White's queen retreats home empty-handed (4.Qe2 cxd5 and 4.Qh4 cxd5 are just as good for Black).", commentHu: "Világos vezére üres kézzel kénytelen visszavonulni (4.Qe2 cxd5 vagy 4.Qh4 cxd5 után is Sötét áll tisztán jobban)." },
        { san: "cxd5", comment: "Now recapture cleanly! Black has a full center and a huge 2-tempo development lead.", commentHu: "Most tisztán visszaveszed a gyalogot — Sötét teljes centrumot és 2 ingyen fejlődési tempót nyert!", badge: "key" },
        { san: "d4", comment: "White tries to catch up in the center.", commentHu: "Világos próbálja visszahozni a centrumot." },
        { san: "Nc6", comment: "Develop smoothly with immediate pressure on d4.", commentHu: "Gördülékeny fejlesztés azonnali nyomással d4-re." },
        { san: "Nf3", comment: "White develops the kingside knight.", commentHu: "Világos kifejleszti a királyszárnyi huszárt." },
        { san: "Bg4", comment: "Pin the f3 knight outside your pawn chain! (4...Bf5 is also super solid.)", commentHu: "Aktív futófejlesztés a gyaloglánc elé, átkötve az f3 huszárt! (A 4...Bf5 is kiváló.)", badge: "idea", arrows: [{ orig: "g4", dest: "d1", brush: "green" }] },
        { san: "Be2", comment: "White breaks the pin.", commentHu: "Világos feloldja az átkötést." },
        { san: "e6", comment: "Rock-solid structure! Next come ...Bd6 and ...O-O — Black already stands clearly better with zero weaknesses!", commentHu: "Hibátlan szerkezet! Jön ...Bd6 és ...O-O — Sötét már a 7. lépésben egyértelműen jobban áll, egyetlen gyengeség nélkül!" },
      ],
    },
    // 3. 600-1000 Amateur 2.Nf3 d5 3.e5
    {
      id: "ck-600-amateur-push",
      name: "vs 2.Nf3 d5 3.e5? Premature Push",
      nameHu: "2.Nf3 d5 3.e5? Elhamarkodott tolás ellen",
      subtitle: "When beginners push e5 without d4 support — crush the center!",
      subtitleHu: "Amikor az ellenfél d4 támogatás nélkül tolja előre e5-öt",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "Without a pawn on d4, White's e5 pawn is a lonely target. Pin f3 with ...Bg4, play ...e6 and ...c5, and win the center effortlessly.",
      planSummaryHu: "A d4 gyalog támogatása nélkül az e5 gyalog gyenge célpont. A ...Bg4 átkötéssel és ...c5-tel azonnal átveszed a kezdeményezést.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel nyit." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "Nf3", comment: "Natural development.", commentHu: "Természetes huszárfejlesztés." },
        { san: "d5", comment: "Always stake your claim in the center on move 2!", commentHu: "A 2. lépésben szinte mindig ...d5-tel foglalod el a centrumot!" },
        { san: "e5", comment: "Common beginner inaccuracy — pushing e5 without d4 leaves huge holes.", commentHu: "Tipikus kezdő hiba: d4 nélkül e5 instabil és hatalmas lyukakat hagy maga mögött." },
        { san: "Bg4", comment: "Pin the f3 knight! Your light-squared bishop comes out actively BEFORE ...e6!", commentHu: "Kösd át az f3 huszárt! A világosmezős futód aktívan kijön még az ...e6 lépés előtt!", badge: "key", arrows: [{ orig: "g4", dest: "d1", brush: "green" }] },
        { san: "Be2", comment: "White breaks the pin.", commentHu: "Világos feloldja az átkötést." },
        { san: "e6", comment: "Lock in a rock-solid pawn chain while your bishop is already outside!", commentHu: "Stabilizálod a gyalogláncot úgy, hogy a futód már kint aktív!" },
        { san: "O-O", comment: "White castles.", commentHu: "Világos sáncol." },
        { san: "c5", comment: "Seize central space and prepare ...Nc6 piling up on e5!", commentHu: "Elfoglalod a centrumot, és ...Nc6-tal máris nyomást gyakorolsz az e5 gyalogra!", badge: "idea" },
      ],
    },
    // 4. 1000-1400 Advance Mainline
    {
      id: "ck-1000-advance-main",
      name: "Advance Variation (3.e5 Bf5)",
      nameHu: "Előretörés változat (3.e5 Bf5)",
      subtitle: "The #1 club response: free your bishop first, then strike with ...c5!",
      subtitleHu: "A leggyakoribb klubszintű válasz: előbb a futó kijön, majd jön a ...c5! ütés",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Develop 3...Bf5 BEFORE playing ...e6, then undermine White's d4 base with ...c5, ...Nc6, and ...Qb6.",
      planSummaryHu: "Fejleszd ki a 3...Bf5 futót még ...e6 előtt, majd támadd meg Világos d4-es bázisát ...c5, ...Nc6 és ...Qb6 lépésekkel!",
      moves: [
        { san: "e4", comment: "White plays 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "White claims the full center.", commentHu: "Világos elfoglalja a teljes centrumot." },
        { san: "d5", comment: "Immediately challenge e4.", commentHu: "Azonnal megtámadod az e4 gyalogot." },
        { san: "e5", comment: "The Advance Variation — gaining space and locking the center.", commentHu: "Az Előretörés változat: Világos térelőnyt szerez és lezárja a centrumot." },
        { san: "Bf5", comment: "THE GOLDEN CARO-KANN MOVE! Unlike the French Defense, your c8 bishop escapes BEFORE ...e6!", commentHu: "A CARO-KANN ARANYSZABÁLYA! A Francia védelemmel ellentétben a c8 futód még ...e6 előtt kijön a lánc elé!", badge: "key", arrows: [{ orig: "c8", dest: "f5", brush: "green" }] },
        { san: "Nf3", comment: "White develops solidly (Short setup).", commentHu: "Világos szolidan fejlődik (Short-rendszer)." },
        { san: "e6", comment: "Now cement your d5 base and open the f8 bishop.", commentHu: "Most megerősíted a d5 bázist és utat nyitsz az f8 futónak." },
        { san: "Be2", comment: "White prepares castling.", commentHu: "Világos előkészíti a sáncot." },
        { san: "c5", comment: "STRIKE THE BASE! Attack d4 right away — never play passively!", commentHu: "TÁMADD A BÁZIST! A ...c5! lépéssel azonnal aláásod Világos d4 pontját — soha ne maradj passzív!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
        { san: "O-O", comment: "White castles.", commentHu: "Világos sáncol." },
        { san: "Nc6", comment: "Add pressure on d4 and prepare ...cxd4, ...Nge7, and ...Bg6/Nf5.", commentHu: "Tovább növeled a nyomást d4-en, előkészítve a ...cxd4 és ...Nge7 manővert." },
      ],
    },
    // 5. 1000-1400 Exchange Variation
    {
      id: "ck-1000-exchange",
      name: "Exchange Variation (3.exd5 cxd5)",
      nameHu: "Csereváltozat (3.exd5 cxd5)",
      subtitle: "Mastering the Carlsbad pawn structure with active piece play",
      subtitleHu: "A Carlsbad gyalogstruktúra uralása aktív figurajátékkal",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "White enters a reversed Queen's Gambit structure. Develop ...Nc6, ...Nf6, ...Bg4 (or ...Bf5), trade off White's strong d3 bishop, and fight for the e4 outpost.",
      planSummaryHu: "Világos fordított Vezércsel szerkezetbe viszi a partit. Fejlessz aktívan (...Nc6, ...Nf6, ...Bg4), cseréld le Világos erős d3 futóját, és szerezd meg az e4 mezőt.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel nyit." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "White claims the center.", commentHu: "Világos centrumot foglal." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Támadás e4 ellen." },
        { san: "exd5", comment: "The Exchange Variation — super popular from 1000 to 1600 Elo.", commentHu: "A Csereváltozat — nagyon népszerű 1000 és 1600 Élő között." },
        { san: "cxd5", comment: "Carlsbad structure! Black gets the half-open c-file.", commentHu: "Kialakul a Carlsbad-struktúra! Sötét megkapja a félig nyitott c-vonalat.", badge: "idea" },
        { san: "Bd3", comment: "White eyes h7 and tries to stop ...Bf5.", commentHu: "Világos a h7-re néz és igyekszik megakadályozni a ...Bf5 lépést." },
        { san: "Nc6", comment: "Immediate pressure on d4! Forces White to spend a tempo on c3.", commentHu: "Azonnali nyomás d4-re! Rákényszeríted Világost a passzív c3 védekezésre.", badge: "key", arrows: [{ orig: "c6", dest: "d4", brush: "green" }] },
        { san: "c3", comment: "White defends d4.", commentHu: "Világos megvédi d4-et." },
        { san: "Nf6", comment: "Develop cleanly toward the center.", commentHu: "Tiszta huszárfejlesztés." },
        { san: "Bf4", comment: "White mirrors development.", commentHu: "Világos is kihozza a futóját." },
        { san: "Bg4", comment: "Active development! Attack the queen, then follow with ...e6, ...Bd6 (trading off White's strong f4 bishop) and ...O-O.", commentHu: "Aktív fejlesztés tempóval a vezérre! Ezután ...e6 és ...Bd6 (Világos veszélyes f4 futójának lecserélése) tökéletes egyenlőséget ad.", badge: "idea" },
      ],
    },
    // 6. 1000-1400 Classical
    {
      id: "ck-1000-classical",
      name: "Classical Mainline (3.Nc3 dxe4 4.Nxe4 Bf5)",
      nameHu: "Klasszikus főváltozat (3.Nc3 dxe4 4.Nxe4 Bf5)",
      subtitle: "Karpov's bulletproof classical system — zero weaknesses!",
      subtitleHu: "Karpov golyóálló klasszikus rendszere — nulla gyengeség",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "After 4...Bf5, retreat smoothly to g6, play ...Nd7 (preventing Nd6#!), ...e6, ...Ngf6, and aim for a superior endgame.",
      planSummaryHu: "A 4...Bf5 után biztonságosan vonulj vissza g6-ra, játssz ...Nd7-et (ami a fojtott mattot is védi!), majd ...e6 és ...Ngf6 után szilárd, aktív állásod lesz.",
      moves: [
        { san: "e4", comment: "White plays 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "White builds the center.", commentHu: "Világos építi a centrumot." },
        { san: "d5", comment: "Strike e4.", commentHu: "Ütés az e4 ellen." },
        { san: "Nc3", comment: "The Classical Mainline defending e4.", commentHu: "A Klasszikus főváltozat: e4 védelme." },
        { san: "dxe4", comment: "Simplify the center cleanly.", commentHu: "Tisztán felszámolod Világos centrumát." },
        { san: "Nxe4", comment: "White recaptures.", commentHu: "Világos visszaüt." },
        { san: "Bf5", comment: "Develop with tempo on the knight!", commentHu: "Fejlődés tempóval a huszár ellen!", badge: "key", arrows: [{ orig: "f5", dest: "e4", brush: "red" }] },
        { san: "Ng3", comment: "White attacks the bishop.", commentHu: "Világos megtámadja a futót." },
        { san: "Bg6", comment: "The bishop stays alive on the h7–b1 diagonal.", commentHu: "A futó biztonságban marad a h7–b1 átlón." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos huszárt fejleszt." },
        { san: "Nd7", comment: "CRITICAL ORDER! Always play ...Nd7 before ...Ngf6 so White has no annoying Ne5 tricks and your e6/Ngf6 follow smoothly.", commentHu: "FONTOS LÉPÉSSORREND! Mindig ...Nd7-tel kezdd (ne ...Nf6-tal!), így kontrollálod e5-öt és elkerülöd a fojtott matt csapdát!", badge: "key" },
        { san: "h4", comment: "White threatens h5 trapping the bishop.", commentHu: "Világos h5-tel fenyeget a futó bezárására." },
        { san: "h6", comment: "Create the h7 escape loft! Now your bishop can NEVER be trapped.", commentHu: "Létrehozod a h7 menekülőmezőt — a futód többé nem zárható be!", badge: "key", highlights: [{ square: "h7", brush: "green" }] },
      ],
    },
    // 7. 1000-1400 Two Knights
    {
      id: "ck-1000-two-knights",
      name: "Two Knights Attack (2.Nf3 d5 3.Nc3)",
      nameHu: "Két Huszár támadás (2.Nf3 d5 3.Nc3)",
      subtitle: "Pinning f3 with 3...Bg4! and neutralizing Bobby Fischer's favorite weapon",
      subtitleHu: "Az f3 huszár átkötése 3...Bg4!-gyel — Fischer kedvenc fegyverének semlegesítése",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "Meet 3.Nc3 with 3...Bg4! If White plays 4.h3, simply trade 4...Bxf3 5.Qxf3 and lock down the dark squares with ...e6 and ...Nf6.",
      planSummaryHu: "Válaszolj 3...Bg4!-gyel! Ha Világos 4.h3-at lép, nyugodtan add oda a futót (4...Bxf3 5.Qxf3), majd ...e6 és ...Nf6-tal tökéletes sötétmezős erődöt kapsz.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "Nf3", comment: "Two Knights move order.", commentHu: "Két huszár lépéssorrend." },
        { san: "d5", comment: "Contest the center.", commentHu: "Centrum-támadás." },
        { san: "Nc3", comment: "Two Knights Attack — very sharp and popular online.", commentHu: "Két Huszár támadás — rendkívül népszerű online fegyver." },
        { san: "Bg4", comment: "THE CLEANEST ANTIDOTE! Pin the f3 knight immediately.", commentHu: "A LEGTISZTÁBB ELLENSZER! Azonnal átkötöd az f3 huszárt.", badge: "key", arrows: [{ orig: "g4", dest: "d1", brush: "green" }] },
        { san: "h3", comment: "White challenges the bishop.", commentHu: "Világos megkérdezi a futót." },
        { san: "Bxf3", comment: "Trade happily! You avoid losing tempi and prepare to lock the center on light squares.", commentHu: "Nyugodtan üsd le! Így nem veszítesz tempót, és a világos mezőkre zárod a gyalogjaidat.", badge: "idea" },
        { san: "Qxf3", comment: "White recaptures with the queen.", commentHu: "Világos vezérrel üt vissza." },
        { san: "e6", comment: "Rock solid! Follow with ...Nf6, ...Be7, ...O-O, and ...dxe4/c5.", commentHu: "Sziklaszilárd szerkezet! Utána ...Nf6, ...Be7, ...O-O — nulla támadási felület Világosnak." },
      ],
    },
    // 8. 1400-1800 Short System
    {
      id: "ck-1400-short-c5",
      name: "vs Short System (4.Nf3 e6 5.Be2 c5!)",
      nameHu: "Short-rendszer ellen (4.Nf3 e6 5.Be2 c5!)",
      subtitle: "Exact middlegame counterplay against the #1 serious White weapon",
      subtitleHu: "Pontos ellenjáték Világos legnépszerűbb 1400–2000+ rendszere ellen",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "Meet the Short System with immediate ...c5! Then develop ...Nc6, ...Nge7, ...cxd4, ...Bg6, and maneuver ...Nf5 to hammer d4.",
      planSummaryHu: "A Short-rendszer ellen azonnali ...c5! kell. Utána ...Nc6, ...Nge7-f5 és ...Bg6 lépésekkel folyamatos nyomást tartasz a d4 ponton.",
      moves: [
        { san: "e4", comment: "White plays 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrumfoglalás." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Támadás e4 ellen." },
        { san: "e5", comment: "Advance Variation.", commentHu: "Előretörés változat." },
        { san: "Bf5", comment: "Free the c8 bishop.", commentHu: "A c8 futó kijön." },
        { san: "Nf3", comment: "The Short System — super solid and favored up to GM level.", commentHu: "A Short-rendszer — a nagymesterek kedvenc fegyvere." },
        { san: "e6", comment: "Support d5.", commentHu: "d5 megtámogatása." },
        { san: "Be2", comment: "Preparing castling and c3.", commentHu: "Sánc és c3 előkészítése." },
        { san: "c5", comment: "Immediate strike! Don't let White consolidate with c3 for free.", commentHu: "Azonnali ellenütés! Ne engedd Világosnak ingyen megszilárdítani a centrumot!", badge: "key" },
        { san: "Be3", comment: "White defends d4 actively and targets c5.", commentHu: "Világos aktívan védi d4-et és támadja c5-öt." },
        { san: "cxd4", comment: "Clarify the center before ...Ne7.", commentHu: "Tisztázod a centrumot ...Ne7 előtt." },
        { san: "Nxd4", comment: "White recaptures.", commentHu: "Világos huszárral üt vissza." },
        { san: "Nge7", comment: "FLEXIBLE KNIGHT! Avoids pins, supports ...Nxd4, and jumps to f5 or g6 attacking e5!", commentHu: "RUGALMAS HUSZÁR! Elkerüli az átkötést, fedezi c6-ot, és f5-re vagy g6-ra ugorva támadja e5-öt!", badge: "idea", arrows: [{ orig: "e7", dest: "f5", brush: "green" }, { orig: "e7", dest: "g6", brush: "blue" }] },
      ],
    },
    // 9. 1400-1800 Tal Variation
    {
      id: "ck-1400-tal-h4",
      name: "vs Tal Variation (4.h4 h5!)",
      nameHu: "Tal-változat ellen (4.h4 h5!)",
      subtitle: "Defusing White's aggressive kingside pawn storm in one move",
      subtitleHu: "Világos agresszív királyszárnyi rohamának semlegesítése egyetlen pontos lépéssel",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "When White plays 4.h4 threatening to trap your f5 bishop with g4, immediately play 4...h5! freezing the kingside and locking in the g4 square forever.",
      planSummaryHu: "Amikor Világos 4.h4-gyel fenyegeti a futód bezárását (g4!), azonnali 4...h5! a válasz: befagyasztod a királyszárnyat, és örökre megkapod a g4 mezőt!",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrumfoglalás." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Támadás e4 ellen." },
        { san: "e5", comment: "Advance Variation.", commentHu: "Előretörés változat." },
        { san: "Bf5", comment: "Develop the bishop outside.", commentHu: "A futó kijön a gyaloglánc elé." },
        { san: "h4", comment: "The Tal Variation — extremely dangerous if you play 4...e6? (then 5.g4! traps the bishop!).", commentHu: "A Tal-változat — életveszélyes, ha rutinszerűen 4...e6?-ot lépsz (mert 5.g4! bezárja a futót!).", badge: "trap" },
        { san: "h5", comment: "THE GOLDEN REFLEX! Stops g4 completely and claims the g4 square for your pieces!", commentHu: "AZ ARANY-REFLEX! Megállítja a g4-et, és örökre gyengíti Világos g4 mezőjét!", badge: "brilliant", arrows: [{ orig: "h5", dest: "g4", brush: "green" }] },
        { san: "Bg5", comment: "White develops actively pinning e7.", commentHu: "Világos aktívan fejlődik." },
        { san: "Qb6", comment: "HIT b2 IMMEDIATELY! Punish the c1 bishop for abandoning the queenside!", commentHu: "CSAPÁS A b2-RE! Azonnal büntesd meg, hogy a c1 futó elhagyta a vezérszárnyat!", badge: "key", arrows: [{ orig: "b6", dest: "b2", brush: "red" }] },
        { san: "Bd3", comment: "White tries to trade off the f5 bishop.", commentHu: "Világos le akarja cserélni az f5 futót." },
        { san: "Bxd3", comment: "Trade cleanly — now b2 is hanging and ...Qxd4 looms!", commentHu: "Nyugodtan cserélj — a b2 gyalog lóg, és utána ...e6, ...c5 tökéletes ellenjáték!" },
      ],
    },
    // 10. 1400-1800 Panov-Botvinnik
    {
      id: "ck-1400-panov",
      name: "vs Panov–Botvinnik Attack (4.c4 Nf6)",
      nameHu: "Panov–Botvinnik támadás ellen (4.c4 Nf6)",
      subtitle: "Accepting the IQP battle and winning the blockade just like Karpov",
      subtitleHu: "Harc az izolált vezérgyalog (IQP) ellen — pontosan Karpov receptje szerint",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Against 4.c4, never grab on c4! Play 4...Nf6, 5...e6, and 6...Bb4! Fight relentlessly for the d5 blockade square and trade into a winning endgame.",
      planSummaryHu: "A 4.c4 ellen sose kapkodj dxc4-gyel! A 4...Nf6, 5...e6 és 6...Bb4! felállással kontrollálod a d5 blokádmezőt, és a figurák cseréjével nyerő végjátékba viszed.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrum." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Ütés e4-re." },
        { san: "exd5", comment: "Exchange.", commentHu: "Csere." },
        { san: "cxd5", comment: "Recapture.", commentHu: "Visszaütés." },
        { san: "c4", comment: "The Panov–Botvinnik Attack! White plays like a Queen's Gambit accepting an Isolated Queen's Pawn for active pieces.", commentHu: "A Panov–Botvinnik támadás! Világos dinamikus figurajátékot keres, vállalva az izolált d4 gyalogot." },
        { san: "Nf6", comment: "Control d5 solidly — never rush ...dxc4.", commentHu: "Szilárdan kontrollálod d5-öt — ne kapkodd el a ...dxc4 ütést." },
        { san: "Nc3", comment: "White heaps pressure on d5.", commentHu: "Világos nyomást tesz d5-re." },
        { san: "e6", comment: "Solid Karpov setup! Supports d5 and prepares ...Bb4.", commentHu: "Karpov klasszikus felépítése: megtámasztja d5-öt és előkészíti a ...Bb4 kötést!", badge: "key" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos huszárt fejleszt." },
        { san: "Bb4", comment: "PIN THE c3 KNIGHT! Undermine White's central control and prepare quick castling.", commentHu: "KÖSD ÁT A c3 HUSZÁRT! Gyors sánc, majd ...dxc4 után blokád a d5 mezőn!", badge: "idea", arrows: [{ orig: "b4", dest: "e1", brush: "green" }] },
      ],
    },
    // 11. 1400-1800 Fantasy Variation
    {
      id: "ck-1400-fantasy",
      name: "vs Fantasy Variation (3.f3 dxe4! 4.fxe4 e5!)",
      nameHu: "Fantasy változat ellen (3.f3 dxe4! 4.fxe4 e5!)",
      subtitle: "Punishing White's weakened e1–h4 diagonal with a violent central strike!",
      subtitleHu: "Világos meggyengült e1–h4 átlójának azonnali megbüntetése 4...e5!-tel",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "3.f3 weakens White's king severely. Capture 3...dxe4! 4.fxe4 and immediately blast open the center with 4...e5! threatening ...Qh4+!",
      planSummaryHu: "A 3.f3 súlyosan gyengíti Világos királyát. Üsd le 3...dxe4!, majd 4.fxe4 után azonnal robbantsd fel a centrumot 4...e5!-tel, fenyegetve a gyilkos ...Qh4+ sakkot!",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel nyit." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrum." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Centrum-támadás." },
        { san: "f3", comment: "The Fantasy Variation! Very trendy on Chess.com — White wants a massive pawn center.", commentHu: "A Fantasy változat — rendkívül divatos fegyver Chess.com-on!" },
        { san: "dxe4", comment: "Accept the challenge immediately!", commentHu: "Azonnal fogadd el a kihívást!", badge: "key" },
        { san: "fxe4", comment: "White's e1–h4 diagonal is wide open!", commentHu: "Világos e1–h4 átlója tárva-nyitva marad!" },
        { san: "e5", comment: "THE KNOCKOUT COUNTER-STRIKE! Threatening ...Qh4+! If 5.dxe5?? Qh4+ wins on the spot!", commentHu: "A KIÜTÉSES ELLENCSAPÁS! Máris fenyeget a ...Qh4+! Ha 5.dxe5?? Qh4+ 6.g3 Qxe4+, Világos azonnali bástyát/partit veszít!", badge: "brilliant", arrows: [{ orig: "d8", dest: "h4", brush: "red" }, { orig: "e5", dest: "d4", brush: "green" }] },
        { san: "Nf3", comment: "White's only good move, defending h4 and attacking e5.", commentHu: "Világos egyetlen jó lépése: védi h4-et és támadja e5-öt." },
        { san: "Be6", comment: "Solid and tricky! Stops Bc4 and prepares ...Nd7, ...Ngf6, and ...Bd6.", commentHu: "Szilárd és rafinált! Megállítja a Bc4-et, és utat nyit a gyors fejlődésnek (...Nd7, ...Ngf6)." },
      ],
    },
    // 12. 1800-2000+ Tartakower/Korchnoi
    {
      id: "ck-1800-tartakower",
      name: "Tartakower / Korchnoi (4...Nf6 5.Nxf6+ exf6)",
      nameHu: "Tartakower / Korchnoi változat (4...Nf6 5.Nxf6+ exf6)",
      subtitle: "Modern 2000+ GM weapon: open e-file, rapid development, zero cramped pieces",
      subtitleHu: "Modern 2000+ nagymesteri fegyver: villámgyors fejlődés és dinamikus bábujáték",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Don't fear doubled f-pawns! After 5...exf6, Black gets effortless piece development (...Bd6, ...O-O, ...Re8, ...Be6), controls e5, and plays for a kingside attack.",
      planSummaryHu: "Ne félj a kettős f-gyalogtól! Az 5...exf6 után Sötét minden figurája villámgyorsan ideális mezőre kerül (...Bd6, ...O-O, ...Re8), és aktív ellenjátékot kap.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrum." },
        { san: "d5", comment: "Strike e4.", commentHu: "Ütés e4-re." },
        { san: "Nc3", comment: "Classical setup.", commentHu: "Klasszikus felállás." },
        { san: "dxe4", comment: "Capture.", commentHu: "Ütés." },
        { san: "Nxe4", comment: "Recapture.", commentHu: "Visszaütés." },
        { san: "Nf6", comment: "The Tartakower / Korchnoi — favored by Firouzja, Carlsen, and Ding Liren!", commentHu: "A modern Tartakower-változat — Firouzja és Carlsen egyik kedvenc fegyvere!", badge: "key" },
        { san: "Nxf6+", comment: "White doubles Black's f-pawns.", commentHu: "Világos megkettőzi Sötét f-gyalogjait." },
        { san: "exf6", comment: "DYNAMIC RECAPTURE! Opens the e-file and f8 bishop immediately — rapid development beats static structure!", commentHu: "DINAMIKUS VISSZAÜTÉS! Azonnal megnyílik az e-vonal és az f8 futó átlója — az aktivitás bőven kárpótol a kettős gyalogért!", badge: "idea", arrows: [{ orig: "f8", dest: "d6", brush: "green" }] },
        { san: "c3", comment: "White fortifies d4.", commentHu: "Világos megerősíti d4-et." },
        { san: "Bd6", comment: "Prime diagonal targeting h2!", commentHu: "Ideális átló a h2 pont felé!" },
        { san: "Bd3", comment: "White develops.", commentHu: "Világos is futót fejleszt." },
        { san: "O-O", comment: "Castle early, then play ...Re8, ...Nd7-f8-g6 (covering the kingside and attacking!).", commentHu: "Gyors sánc, majd ...Re8 és a klasszikus ...Nd7-f8-g6 huszármanőver!" },
      ],
    },
    // 13. 1800-2000+ Botvinnik-Carls 3...c5
    {
      id: "ck-1800-advance-c5",
      name: "Botvinnik–Carls Advance (3.e5 c5!)",
      nameHu: "Botvinnik–Carls Előretörés (3.e5 c5!)",
      subtitle: "Surprise Advance specialists with an instant move-3 ...c5! counterstrike",
      subtitleHu: "Lepd meg az Előretörés specialistáit már a 3. lépésben jövő ...c5!-tel!",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Instead of 3...Bf5, hit d4 immediately on move 3! Against 4.dxc5, play 4...e6 and win the c5 pawn back with a superior center and active pieces.",
      planSummaryHu: "A 3...Bf5 helyett már a 3. lépésben szétvered d4-et! Ha 4.dxc5, a 4...e6 és ...Nc6 visszaszerzi a gyalogot hatalmas bábujátékkal.",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-et lép." },
        { san: "c6", comment: "Caro-Kann Defense.", commentHu: "Caro-Kann védelem." },
        { san: "d4", comment: "Center.", commentHu: "Centrum." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Centrum-támadás." },
        { san: "e5", comment: "Advance Variation.", commentHu: "Előretörés változat." },
        { san: "c5", comment: "SHARP SURPRISE! Takes White completely out of Short/Tal prep!", commentHu: "ÉLES MEGLEPETÉS! Azonnal kizökkenti Világost minden Short- és Tal-felkészüléséből!", badge: "brilliant", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
        { san: "dxc5", comment: "The critical test — White grabs c5.", commentHu: "A kritikus teszt: Világos elveszi a c5 gyalogot." },
        { san: "e6", comment: "Attack c5 with the bishop right away!", commentHu: "Azonnal visszatámadod a c5 gyalogot a futóval!", badge: "key" },
        { san: "Nf3", comment: "White develops naturally.", commentHu: "Világos fejlődik." },
        { san: "Bxc5", comment: "Regain the pawn with active development and easy play against e5.", commentHu: "Visszaszerzed a gyalogot, és aktív figurákkal nyomást helyezel az e5/f2 mezőkre." },
      ],
    },
    // 14. 1800-2000+ Deep Classical
    {
      id: "ck-1800-classical-deep",
      name: "Classical Deep Theory (6.h4 h6 7.Nf3 Nd7 8.h5)",
      nameHu: "Klasszikus mély elmélet (6.h4 h6 7.Nf3 Nd7 8.h5)",
      subtitle: "Navigating 1800–2000+ positional pressure with ...Ngf6 and ...c5!",
      subtitleHu: "1800–2000+ pozíciós teszt kezelése ...Ngf6-tal és a felszabadító ...c5!-tel",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "White grabs kingside space with h4-h5 and Bd3. Trade off the strong light-squared bishop (...Bxd3 Qxd3), castle safely, and break with ...c5!",
      planSummaryHu: "Világos h4-h5-tel és Bd3-mal teret nyer. Cseréld le az erős d3 futót (...Bxd3 Qxd3), sáncolj biztonságosan, majd törj ki ...c5!-tel!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "c6", comment: "Caro-Kann.", commentHu: "Caro-Kann." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "3.Nc3", commentHu: "3.Nc3" },
        { san: "dxe4", comment: "3...dxe4", commentHu: "3...dxe4" },
        { san: "Nxe4", comment: "4.Nxe4", commentHu: "4.Nxe4" },
        { san: "Bf5", comment: "4...Bf5", commentHu: "4...Bf5" },
        { san: "Ng3", comment: "5.Ng3", commentHu: "5.Ng3" },
        { san: "Bg6", comment: "5...Bg6", commentHu: "5...Bg6" },
        { san: "h4", comment: "6.h4 — the top GM test.", commentHu: "6.h4 — a legkeményebb nagymesteri teszt." },
        { san: "h6", comment: "Make room on h7!", commentHu: "Helyet csinálsz a h7-en!", badge: "key" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Nd7", comment: "Cover e5 and d6!", commentHu: "Feded e5-öt és d6-ot!" },
        { san: "h5", comment: "White pushes the bishop back.", commentHu: "Világos hátrébb szorítja a futót." },
        { san: "Bh7", comment: "Tucked safely on h7 — ready to trade on d3!", commentHu: "Biztonságban a h7-en — készen áll a d3 futó lecserélésére!" },
        { san: "Bd3", comment: "White offers the trade.", commentHu: "Világos futócserét ajánl." },
        { san: "Bxd3", comment: "Always trade! White's light-squared bishop is their best attacking piece.", commentHu: "Mindig cserélj! Világos világosmezős futója a legveszélyesebb támadó figurája.", badge: "idea" },
        { san: "Qxd3", comment: "White recaptures.", commentHu: "Világos vezérrel üt vissza." },
        { san: "e6", comment: "Solid! Next come ...Ngf6, ...Be7, ...O-O, and the liberating ...c5! break.", commentHu: "Tökéletes szilárdság! Következik ...Ngf6, ...Be7, ...O-O, majd a felszabadító ...c5! áttörés." },
      ],
    },
    // 15. Trap Avoidance: Nd6# Smothered Mate
    {
      id: "ck-trap-smothered",
      name: "Trap Defense: Never Fall for Nd6# Smothered Mate!",
      nameHu: "Csapda-védelem: Soha ne ess bele a Nd6# fojtott mattba!",
      subtitle: "The #1 tragic mistake Caro-Kann players make below 1500 Elo",
      subtitleHu: "Az 1. számú tragikus hiba 1500 Élő alatt — és hogyan kerüld el örökre",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "trap",
      planSummary: "After 4.Nxe4 Nd7 5.Qe2?! NEVER play 5...Ngf6?? because 6.Nd6# is instant smothered checkmate! Play 5...e6! first — covering d6 and developing cleanly.",
      planSummaryHu: "4.Nxe4 Nd7 5.Qe2?! után SOHA ne lépj 5...Ngf6??-ot, mert 6.Nd6# azonnali fojtott matt! Előbb 5...e6! vagy 5...Qc7, és Világos vezére ügyetlenül áll e2-n!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "c6", comment: "Caro-Kann.", commentHu: "Caro-Kann." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "3.Nc3", commentHu: "3.Nc3" },
        { san: "dxe4", comment: "3...dxe4", commentHu: "3...dxe4" },
        { san: "Nxe4", comment: "4.Nxe4", commentHu: "4.Nxe4" },
        { san: "Nd7", comment: "Karpov Variation — preparing ...Ngf6.", commentHu: "Karpov-változat: előkészíti a ...Ngf6-ot." },
        { san: "Qe2", comment: "SNEAKY TRAP! Pins the e7 pawn so Nd6# is threatened if you play 5...Ngf6??!", commentHu: "ALATTOMOS CSAPDA! Átköti az e7 gyalogot — ha gépiesen 5...Ngf6??-ot lépsz, jön 6.Nd6# fojtott matt!", badge: "trap", arrows: [{ orig: "e2", dest: "e8", brush: "red" }, { orig: "e4", dest: "d6", brush: "red" }] },
        { san: "e6", comment: "SAFE & SMART! Opens the f8 bishop to cover d6 — trap completely neutralized!", commentHu: "BIZTONSÁGOS ÉS OKOS! Megnyitja az f8 futót, ami védi d6-ot — a csapda teljesen hatástalanítva!", badge: "key", arrows: [{ orig: "f8", dest: "d6", brush: "green" }] },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Ngf6", comment: "NOW ...Ngf6 is 100% safe, and White's e2 queen actually blocks their own f1 bishop!", commentHu: "MOST már 100%-osan biztonságos a ...Ngf6, ráadásul Világos e2 vezére blokkolja a saját f1 futóját!" },
      ],
    },
    // 16. Middlegame Plan: Trading the bad bishop & c-file takeover
    {
      id: "ck-mid-cfile",
      name: "Middlegame Plan: The ...c5 Break & c-File Domination",
      nameHu: "Középjáték-terv: A ...c5 áttörés és a c-vonal uralma",
      subtitle: "How to convert a solid Caro-Kann opening into a winning middlegame",
      subtitleHu: "Hogyan váltsd át a stabil Caro-Kann nyitást nyerő középjáték-nyomásra",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "middlegame",
      planSummary: "Once you trade off the light-squared bishops and open the c-file with ...c5, put your rooks on c8 and a knight on f5 — White's d4 and c3 pawns crumble.",
      planSummaryHu: "Ha lecserélted a világosmezős futókat és ...c5-tel megnyitottad a c-vonalat, jön a ...Rc8 bástya és az ...Nf5 huszár — Világos d4 és c3 pontjai összeroppannak.",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "c6", comment: "Caro-Kann.", commentHu: "Caro-Kann." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "e5", comment: "Advance Variation.", commentHu: "Előretörés változat." },
        { san: "Bf5", comment: "Free the bishop.", commentHu: "A futó kijön." },
        { san: "Bd3", comment: "White offers a bishop trade.", commentHu: "Világos futócserét ajánl." },
        { san: "Bxd3", comment: "TRADE HAPPILY! You eliminate White's attacking bishop and remove your potentially blocked bishop.", commentHu: "ÖRÖMMEL CSERÉLJ! Eltünteted Világos jó támadó futóját.", badge: "key" },
        { san: "Qxd3", comment: "White recaptures.", commentHu: "Világos visszaüt." },
        { san: "e6", comment: "Lock in the dark-square chain.", commentHu: "Megerősíted a gyalogláncot." },
        { san: "Ne2", comment: "White develops.", commentHu: "Világos huszárt fejleszt." },
        { san: "c5", comment: "THE DEFINING BREAK! Open the c-file and attack d4!", commentHu: "A DÖNTŐ ÁTTÖRÉS! Megnyitod a c-vonalat és támadod d4-et!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "green" }] },
        { san: "c3", comment: "White holds d4.", commentHu: "Világos tartja d4-et." },
        { san: "Nc6", comment: "Pile onto d4 — next come ...Qb6, ...Rc8, and ...Nge7-f5! Classic Capablanca strategy!", commentHu: "Nyomás d4-re — következik ...Qb6, ...Rc8 és ...Nge7-f5! Tankönyvi Capablanca-stratégia!", badge: "idea", arrows: [{ orig: "c6", dest: "d4", brush: "green" }, { orig: "d8", dest: "b6", brush: "blue" }] },
      ],
    },
  ];

  // 3 Flores Rios Pawn Structure Guides
  const pawnStructures = [
    {
      id: "ck-ps-advance",
      name: { hu: "Caro-Kann Előretörés lánc (e5/d4 vs d5/e6)", en: "Caro-Kann Advance Chain (e5/d4 vs d5/e6)" },
      subtitle: { hu: "A c5-áttörés és a világosmezős futók cseréje", en: "The ...c5 break & trading light-squared bishops" },
      fen: fenAfter(["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2", "c5", "c3", "Nc6"]),
      orientation: "black",
      summary: {
        hu: "Ez a struktúra a Francia védelem „javított kiadása”: a c8 futód kint van a gyaloglánc előtt, ezért Sötét gond nélkül támadhatja a d4-es bázist ...c5-tel, ...Nc6-tal és ...Qb6-tal.",
        en: "This structure is the 'upgraded French Defense': your c8 bishop is already outside the pawn chain, so Black attacks the d4 base freely with ...c5, ...Nc6, and ...Qb6.",
      },
      keyBreaks: [
        { hu: "...c5! — az 1. számú gyalogtörés a d4 bázis szétverésére és a c-vonal megnyitására", en: "...c5! — the #1 pawn break to smash the d4 base and open the c-file" },
        { hu: "...f6 — a 2. számú törés, ha Világos túl sok figurát hagy a vezérszárnyon és elgyengül az e5 csúcs", en: "...f6 — secondary break undermining White's e5 apex once developed" },
      ],
      whitePlans: [
        { hu: "Királyszárnyi térelőny kihasználása: f4-f5 vagy h4-h5 roham", en: "Use kingside space for an f4-f5 or h4-h5 pawn storm" },
        { hu: "d4 megtartása c3-mal és bábuk összpontosítása az e5 ék mögött", en: "Cement d4 with c3 and build piece pressure behind the e5 wedge" },
      ],
      blackPlans: [
        { hu: "Azonnali nyomás d4-re (...c5, ...Nc6, ...Qb6, ...Nge7-f5)", en: "Immediate pressure on d4 (...c5, ...Nc6, ...Qb6, ...Nge7-f5)" },
        { hu: "A f5 futó lecserélése Világos jó futójára, majd a c-vonal uralma ...Rc8-cal", en: "Trade off the f5 bishop for White's good bishop, then dominate the c-file with ...Rc8" },
      ],
      highlights: [
        { square: "d4", brush: "red" },
        { square: "e5", brush: "yellow" },
        { square: "c5", brush: "green" },
      ],
      arrows: [
        { orig: "c5", dest: "d4", brush: "green" },
        { orig: "c6", dest: "d4", brush: "green" },
        { orig: "d8", dest: "b6", brush: "blue" },
      ],
    },
    {
      id: "ck-ps-carlsbad",
      name: { hu: "Carlsbad Csere-struktúra (d4 vs d5/e6)", en: "Carlsbad Exchange Structure (d4 vs d5/e6)" },
      subtitle: { hu: "A félig nyitott c-vonal és az e4 támaszpont harca", en: "Half-open c-file & battle for the e4 outpost" },
      fen: fenAfter(["e4", "c6", "d4", "d5", "exd5", "cxd5", "Bd3", "Nc6", "c3", "Nf6", "Bf4", "Bg4", "Qb3", "Qd7"]),
      orientation: "black",
      summary: {
        hu: "A Csereváltozat egy fordított Vezércsel Carlsbad-szerkezetet ad. Sötét megkapja a félig nyitott c-vonalat és az e4 mezőt, miközben Világos a b4-b5 kisebbségi támadással vagy e-vonalas játékkal próbálkozik.",
        en: "The Exchange Variation creates a reversed Queen's Gambit Carlsbad structure. Black gets the half-open c-file and e4 outpost while White plays on the e-file or prepares b4-b5.",
      },
      keyBreaks: [
        { hu: "...e5 — centrális felszabadító áttörés, ha Világos passzívan játszik", en: "...e5 — central liberating break if White plays passively" },
        { hu: "...b5-b4 — ellenjáték a vezérszárnyon a c-vonalon keresztül", en: "...b5-b4 — queenside counterplay along the half-open c-file" },
      ],
      whitePlans: [
        { hu: "Az e5 támaszpont elfoglalása huszárral (Ne5) és királyszárnyi támadás", en: "Plant a knight on e5 and launch a kingside attack" },
        { hu: "Vezérszárnyi előrenyomulás (b4-b5) gyengeségek keltésére", en: "Queenside expansion (b4-b5) to create backward pawns" },
      ],
      blackPlans: [
        { hu: "Világos erős f4/d3 futójának lecserélése (...Bd6!)", en: "Trade off White's active light-squared bishop (...Bd6!)" },
        { hu: "Bástya a c-vonalra (...Rc8), huszár e4-re vagy c4-re (...Na5-c4)", en: "Place rooks on the c-file (...Rc8) and jump a knight to e4 or c4 (...Na5-c4)" },
      ],
      highlights: [
        { square: "c4", brush: "green" },
        { square: "e4", brush: "green" },
        { square: "d4", brush: "yellow" },
      ],
      arrows: [
        { orig: "a8", dest: "c8", brush: "green" },
        { orig: "c6", dest: "a5", brush: "blue" },
      ],
    },
    {
      id: "ck-ps-iqp",
      name: { hu: "Panov–Botvinnik IQP (Izolált d4 gyalog)", en: "Panov–Botvinnik IQP (Isolated d4 Pawn)" },
      subtitle: { hu: "Blokád d5-ön + figuracserék = nyerő végjáték!", en: "Blockade on d5 + piece trades = winning endgame!" },
      fen: fenAfter(["e4", "c6", "d4", "d5", "exd5", "cxd5", "c4", "Nf6", "Nc3", "e6", "Nf3", "Bb4", "cxd5", "Nxd5", "Bd2", "Nc6"]),
      orientation: "black",
      summary: {
        hu: "Mauricio Flores Rios egyik legfontosabb leckéje: az izolált d4 gyalog középjátékban teret ad Világosnak, DE végjátékban halálos gyengeség! Sötét feladata a d5 mező betonbiztos blokádja és a figurák szisztematikus cseréje.",
        en: "One of Flores Rios's golden rules: an isolated d4 pawn gives White middlegame activity, BUT becomes a fatal weakness in the endgame! Black blockades d5 firmly and trades pieces.",
      },
      keyBreaks: [
        { hu: "d5 blokád megtartása huszárral (...Nd5) — megbénítja Világos d4-d5 áttörését!", en: "Firm blockade on d5 (...Nd5) — paralyzes White's d4-d5 break!" },
        { hu: "...e5 — csak akkor, ha taktikailag tiszta fölényt ad", en: "...e5 — only when tactically advantageous" },
      ],
      whitePlans: [
        { hu: "Figurák megőrzése és gyors támadás a királyszárnyon (d5 törés vagy Bg5-Qh5)", en: "Keep pieces on the board and attack quickly on the kingside" },
        { hu: "Az e5 mező használata támaszpontként", en: "Use the e5 outpost for a knight" },
      ],
      blackPlans: [
        { hu: "Minden kis tiszt és a vezér cseréjének keresése — minden csere Sötétnek kedvez!", en: "Seek minor piece and queen trades — every trade brings the winning endgame closer!" },
        { hu: "Nyomásgyakorlás a d4 gyalogra (...Bf6, ...Rd8, ...Nc6)", en: "Pile pressure onto the isolated d4 pawn (...Bf6, ...Rd8, ...Nc6)" },
      ],
      highlights: [
        { square: "d5", brush: "green" },
        { square: "d4", brush: "red" },
      ],
      arrows: [
        { orig: "c6", dest: "d4", brush: "red" },
        { orig: "f8", dest: "b4", brush: "blue" },
      ],
    },
  ];

  // 4 Interactive Middlegame Decision Quizzes
  const decisionQuizzes = [
    {
      id: "ck-quiz-tal-h5",
      title: { hu: "Kvíz 1: Megmenteni a futót a Tal-roham ellen!", en: "Quiz 1: Save the Bishop vs the Tal Storm!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "c6", "d4", "d5", "e5", "Bf5", "h4"]),
      orientation: "black",
      prompt: {
        hu: "Világos 4.h4-gyel fenyegeti, hogy 5.g4-gyel bezárja az f5 futódat. Mi Sötét egyetlen pontos, azonnali válasza?",
        en: "White just played 4.h4 threatening 5.g4 to trap your f5 bishop. What is Black's crispest prophylactic response?",
      },
      acceptedMoves: ["h5", "h7h5", "h6", "h7h6"],
      bestMoveSan: "h5",
      hint: {
        hu: "Állítsd meg a g4 gyalogot véglegesen a h-gyalogoddal!",
        en: "Stop the g4 advance permanently with your h-pawn!",
      },
      explanation: {
        hu: "4...h5! teljesen befagyasztja a királyszárnyat, megvédi a futót, és örökre meggyengíti Világos g4 mezőjét. (4...h6 is megmenekül, de 4...h5! a legaktívabb!)",
        en: "4...h5! freezes the kingside completely, keeps the f5 bishop active, and leaves a permanent hole on g4.",
      },
      arrows: [{ orig: "h7", dest: "h5", brush: "green" }],
    },
    {
      id: "ck-quiz-c5-break",
      title: { hu: "Kvíz 2: A Caro-Kann lelke — mikor törj ki?", en: "Quiz 2: The Soul of the Caro-Kann — Find the Break!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2"]),
      orientation: "black",
      prompt: {
        hu: "A nyitás alapja megvan: a futó kint van, d5 biztosított. Melyik kulcs-gyalogtöréssel támadod meg azonnal Világos d4-es bázisát?",
        en: "Your bishop is outside and d5 is solid. Which defining pawn break immediately attacks White's d4 base?",
      },
      acceptedMoves: ["c5", "c6c5"],
      bestMoveSan: "c5",
      hint: {
        hu: "Támadd meg a d4 gyalogot a c-vonalról!",
        en: "Strike the d4 pawn from the c-file!",
      },
      explanation: {
        hu: "5...c5! a Caro-Kann Előretörés legfontosabb terve: azonnal aláássa Világos centrumát, mielőtt c3-mal bebetonozná d4-et.",
        en: "5...c5! is the heartbeat of the Advance Caro-Kann — immediately undermining White's center before they consolidate.",
      },
      arrows: [{ orig: "c6", dest: "c5", brush: "green" }],
    },
    {
      id: "ck-quiz-fantasy-e5",
      title: { hu: "Kvíz 3: A Fantasy (3.f3) azonnali megbüntetése!", en: "Quiz 3: Punish the Fantasy Variation (3.f3)!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "c6", "d4", "d5", "f3", "dxe4", "fxe4"]),
      orientation: "black",
      prompt: {
        hu: "Világos elgyengítette az e1–h4 átlót. Melyik robbanékony centrum-lépés fenyegeti a halálos ...Qh4+ betörést?",
        en: "White's e1–h4 diagonal is dangerously exposed. Which explosive central break unleashes ...Qh4+ threats?",
      },
      acceptedMoves: ["e5", "e7e5"],
      bestMoveSan: "e5",
      hint: {
        hu: "Nyisd meg a d8–h4 átlót egy merész gyaloglökéssel a centrumban!",
        en: "Open the d8–h4 diagonal with a bold central pawn strike!",
      },
      explanation: {
        hu: "4...e5! azonnal szétrobbantja Világos centrumát! Ha 5.dxe5??, akkor 5...Qh4+! 6.g3 Qxe4+ nyeri a h1 bástyát.",
        en: "4...e5! blows open White's center! If 5.dxe5?? then 5...Qh4+! 6.g3 Qxe4+ forks the king and h1 rook.",
      },
      arrows: [{ orig: "e7", dest: "e5", brush: "green" }, { orig: "d8", dest: "h4", brush: "red" }],
    },
    {
      id: "ck-quiz-smothered-defense",
      title: { hu: "Kvíz 4: Kerüld el a Nd6# fojtott mattot!", en: "Quiz 4: Dodge the Famous Nd6# Smothered Mate!" },
      eloTier: "600–1000",
      fen: fenAfter(["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nd7", "Qe2"]),
      orientation: "black",
      prompt: {
        hu: "VIGYÁZAT! Világos 5.Qe2-t lépett, és a 5...Ngf6?? lépésre 6.Nd6# azonnali matt lenne! Melyik nyugodt lépés semlegesíti teljesen a csapdát?",
        en: "DANGER! White played 5.Qe2 setting up 6.Nd6# if you blindly play 5...Ngf6?? Which calm move neutralizes the trap completely?",
      },
      acceptedMoves: ["e6", "e7e6", "Qc7", "d8c7", "Ndf6", "d7f6"],
      bestMoveSan: "e6",
      hint: {
        hu: "Nyisd meg az f8 futódat, hogy védje a d6 mezőt (vagy lépj el a vezérrel/huszárral)!",
        en: "Open your f8 bishop to cover d6!",
      },
      explanation: {
        hu: "5...e6! tökéletesen védi a d6 mezőt az f8 futóval — most már a következő lépésben 100%-osan biztonságos a ...Ngf6, miközben Világos e2 vezére csak útban van!",
        en: "5...e6! opens the f8 bishop to cover d6 — next move ...Ngf6 is 100% safe while White's queen awkwardly blocks their own f1 bishop.",
      },
      arrows: [{ orig: "e7", dest: "e6", brush: "green" }],
    },
  ];

  // 2 Complete Verified Historic Master Model Games
  const nimzoCapaSans = [
    "e4","c6","d4","d5","e5","Bf5","Bd3","Bxd3","Qxd3","e6","Nc3","Qb6",
    "Nge2","c5","dxc5","Bxc5","O-O","Ne7","Na4","Qc6","Nxc5","Qxc5",
    "Be3","Qc7","f4","Nf5","c3","Nc6","Rad1","g6","g4","Nxe3",
    "Qxe3","h5","g5","O-O","Nd4","Qb6","Rf2","Rfc8","a3","Rc7",
    "Rd3","Na5","Re2","Re8","Kg2","Nc6","Red2","Rec8","Re2","Ne7",
    "Red2","Rc4","Qh3","Kg7","Rf2","a5","Re2","Nf5","Nxf5+","gxf5",
    "Qf3","Kg6","Red2","Re4","Rd4","Rc4","Qf2","Qb5","Kg3","Rcxd4",
    "cxd4","Qc4","Kg2","b5","Kg1","b4","axb4","axb4","Kg2","Qc1",
    "Kg3","Qh1","Rd3","Re1","Rf3","Rd1","b3","Rc1","Re3","Rf1"
  ];

  const karpovSans = [
    "e4","c6","d4","d5","exd5","cxd5","c4","Nf6","Nc3","e6","Nf3","Bb4",
    "cxd5","Nxd5","Qc2","Nc6","a3","Nxc3","bxc3","Ba5","Bd3","Nxd4",
    "Nxd4","Qxd4","Bb5+","Bd7","O-O","Qe5","Bxd7+","Kxd7","Qa4+","Ke7",
    "Rb1","b6","Rb5","Qc7","Qg4","Kf8","c4","h5","Qf3","Rc8",
    "Bb2","Kg8","Rd1","Rh6","c5","a6","Rb3","Qxc5","g3","h4",
    "Rc1","Qxc1+","Bxc1","Rxc1+","Kg2","h3+"
  ];

  const modelGames = [
    {
      id: "ck-model-nimzo-capa-1927",
      title: {
        hu: "Nimzowitsch – Capablanca (New York, 1927) • Az Előretörés tankönyvi megsemmisítése",
        en: "Nimzowitsch vs Capablanca (New York, 1927) • Crushing the Advance Caro-Kann",
      },
      white: "Aron Nimzowitsch",
      black: "José Raúl Capablanca",
      event: "New York International",
      year: 1927,
      result: "0-1",
      eco: "B12",
      orientation: "black",
      summary: {
        hu: "A sakktörténelem legtanulságosabb Caro-Kann Előretörés játszmája: Capablanca lecseréli a világosmezős futóját, ...c5!-tel megnyitja a c-vonalat, teljesen átveszi az irányítást, majd a c1–h1 betöréssel szétzúzza Nimzowitsch táborát.",
        en: "The most instructive Advance Caro-Kann in chess history: Capablanca trades off his light-squared bishop, breaks open the c-file with ...c5!, dominates every open file, and infiltrates White's back rank.",
      },
      keyMoveIndices: [5, 7, 13, 31, 65, 81],
      moves: buildAnnotatedGame(nimzoCapaSans, {
        5: {
          en: "3...Bf5! The classic Caro-Kann idea — bring the bishop outside before closing the chain with ...e6.",
          hu: "3...Bf5! A klasszikus Caro-Kann gondolat: a futó kijön a gyaloglánc elé, mielőtt ...e6-tal bezárnád.",
          badge: "key",
          arrows: [{ orig: "c8", dest: "f5", brush: "green" }],
        },
        7: {
          en: "4...Bxd3! Happily trading off the light-squared bishops leaves White without their key attacking piece.",
          hu: "4...Bxd3! Capablanca örömmel lecseréli a világosmezős futókat — Világos elveszíti legjobb támadó bábuját.",
          badge: "key",
        },
        13: {
          en: "7...c5! THE DEFINING CARO-KANN BREAK! Immediately strikes White's d4 base and opens the c-file for Black's rooks.",
          hu: "7...c5! A CARO-KANN DÖNTŐ ÁTTÖRÉSE! Azonnal szétbontja Világos d4 bázisát és megnyitja a c-vonalat Sötét bástyái számára.",
          badge: "brilliant",
          arrows: [{ orig: "c5", dest: "d4", brush: "green" }],
        },
        25: {
          en: "13...Nf5! A classic Caro-Kann knight outpost pressuring d4 and e3 simultaneously.",
          hu: "13...Nf5! Klasszikus Caro-Kann huszármező: egyszerre támadja d4-et és e3-at.",
          badge: "idea",
        },
        31: {
          en: "16...Nxe3! Eliminating White's dark-squared bishop too, leaving Black in total control of the dark squares and c-file.",
          hu: "16...Nxe3! Eltünteti Világos másik futóját is, így Sötét uralja a c-vonalat és a sötét mezőket.",
          badge: "key",
        },
        65: {
          en: "33...Re4! Seizing the e4 outpost and preparing to invade via the c-file!",
          hu: "33...Re4! Bástya az e4 kulcsmezőre — Világos teljesen megbénult!",
          badge: "key",
        },
        81: {
          en: "41...Qc1! Invasion on the first rank! Capablanca's queen and rooks overwhelm White's king.",
          hu: "41...Qc1! Betörés az alapsorra! Capablanca vezére és bástyája matthálóba szorítja Világost.",
          badge: "brilliant",
          arrows: [{ orig: "c1", dest: "h1", brush: "red" }],
        },
        91: {
          en: "46...Rf1! 0–1! White resigned: after 47.Qxf1 Qxf1+ or ...Qh1-g2, mate or massive material loss is unavoidable.",
          hu: "46...Rf1! 0–1! Nimzowitsch feladta: a vezér és bástya ellenállhatatlanul mattol.",
          badge: "brilliant",
        },
      }),
    },
    {
      id: "ck-model-karpov-2009",
      title: {
        hu: "Ghaem Maghami – Karpov (Teherán, 2009) • Panov–Botvinnik taktikai mestermű",
        en: "Ghaem Maghami vs Karpov (Tehran, 2009) • Panov–Botvinnik Tactical Masterpiece",
      },
      white: "Ehsan Ghaem Maghami",
      black: "Anatoly Karpov",
      event: "Tehran Rapid Match",
      year: 2009,
      result: "0-1",
      eco: "B14",
      orientation: "black",
      summary: {
        hu: "Anatolij Karpov megmutatja, hogy a Caro-Kann egyáltalán nem „passzív”: a Panov–Botvinnik támadásban 11...Nxd4!-gyel taktikailag lerombolja Világos centrumát, majd a legendás 27...Qxc1+! vezéráldozattal kényszerít mattot!",
        en: "Anatoly Karpov proves the Caro-Kann is anything but passive: in the Panov–Botvinnik Attack he shatters White's center with 11...Nxd4! and finishes with the stunning queen sacrifice 27...Qxc1+!",
      },
      keyMoveIndices: [11, 21, 53, 57],
      moves: buildAnnotatedGame(karpovSans, {
        11: {
          en: "6...Bb4! Pinning c3 and neutralizing White's central initiative in the Panov–Botvinnik.",
          hu: "6...Bb4! Átköti a c3 huszárt és megállítja Világos centrális kezdeményezését a Panov-támadásban.",
          badge: "key",
        },
        21: {
          en: "11...Nxd4!! TACTICAL STRIKE! Exploiting the pin on the c3 pawn along the a5–e1 diagonal to win a clean central pawn!",
          hu: "11...Nxd4!! TAKTIKAI CSAPÁS! Kihasználja, hogy a c3 gyalog át van kötve az a5–e1 átlón, és tisztán elviszi a d4 gyalogot!",
          badge: "brilliant",
          arrows: [{ orig: "c6", dest: "d4", brush: "red" }, { orig: "a5", dest: "c3", brush: "green" }],
        },
        53: {
          en: "27...Qxc1+!! QUEEN SACRIFICE! Karpov trades his queen for two active rooks and an unstoppable mating net!",
          hu: "27...Qxc1+!! VEZÉRÁLDOZAT! Karpov szétrobbantja Világos alapsorát és védhetetlen matthálót fon!",
          badge: "brilliant",
          arrows: [{ orig: "c5", dest: "c1", brush: "red" }],
        },
        57: {
          en: "29...h3+! 0–1! After 30.Kxh3 Rh1+ 31.Kg2 Rcg1# it is checkmate! Pure Caro-Kann perfection.",
          hu: "29...h3+! 0–1! 30.Kxh3 Rh1+ 31.Kg2 Rcg1# védhetetlen matt! A Caro-Kann támadó ereje teljes pompájában.",
          badge: "brilliant",
          arrows: [{ orig: "h4", dest: "h3", brush: "red" }],
        },
      }),
    },
  ];

  // 3 Characteristic Opening Endgames (Playable vs Stockfish!)
  const characteristicEndgames = [
    {
      id: "ck-end-good-knight",
      title: {
        hu: "Caro-Kann végjáték 1: Jó huszár a rossz futó ellen",
        en: "Caro-Kann Endgame 1: Good Knight vs Bad Light-Squared Bishop",
      },
      eloTier: "1000–1400",
      fen: "8/pp3pkp/4p1p1/3pPn2/3P4/2P5/PP2B1PP/6K1 b - - 0 32",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Tipikus Előretörés Caro-Kann végjáték: Világos gyalogjai világos mezőkön (c3, d4, e5) állnak, így a saját futója rossz! A sötét huszár uralja az f5/e3 mezőket, a királyod pedig betör a sötét mezőkön.",
        en: "Classic Advance Caro-Kann endgame: White's pawns sit on light squares (c3, d4, e5), turning their bishop into a tall pawn. Activate your king and dominate the dark squares with your knight!",
      },
      keyRules: [
        { hu: "Aktivizáld a királyodat a centrum felé (...Kf7-e7) és készíts ...f6 áttörést vagy ...a5-b5 vezérszárnyi nyomást!", en: "Centralize your king immediately and probe both wings!" },
        { hu: "Tartsd a huszárodat sötét mezőkön (f5, e3, c4) — a rossz futó képtelen elűzni!", en: "Keep your knight on dark squares (f5, e3, c4) where the bishop cannot touch it!" },
      ],
      recommendedElo: 1150,
      highlights: [{ square: "f5", brush: "green" }, { square: "e2", brush: "red" }],
    },
    {
      id: "ck-end-iqp-crush",
      title: {
        hu: "Caro-Kann végjáték 2: A Panov IQP (d4) felmorzsolása",
        en: "Caro-Kann Endgame 2: Winning the Isolated d4 Pawn (Panov)",
      },
      eloTier: "1400–1800",
      fen: "3r2k1/pp3ppp/4p3/3n4/3P4/P7/1P3PPP/3R1NK1 b - - 0 28",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Karpov álomvégjátéka a Panov–Botvinnik támadásból: a d5 huszár bebetonozta a blokádot, a d8 bástya az izolált d4-et ostromolja, a királyod gyorsan beér a centrumba.",
        en: "Karpov's dream Panov endgame: your d5 knight permanently blockades the isolated d4 pawn while your d8 rook ties White down. Bring your king in and harvest the weakness!",
      },
      keyRules: [
        { hu: "Soha ne engedd Világost d4-d5-tel megszabadulni a gyengeségétől!", en: "Never let White trade off their isolated d4 pawn!" },
        { hu: "Hozd be a királyt (...Kf8-e7-d6) és duplázd a nyomást a d4-en és b2/a3-on!", en: "March your king to e7-d6 and create a second weakness on the queenside!" },
      ],
      recommendedElo: 1300,
      highlights: [{ square: "d5", brush: "green" }, { square: "d4", brush: "red" }],
    },
    {
      id: "ck-end-carlsbad-cfile",
      title: {
        hu: "Caro-Kann végjáték 3: Carlsbad c-vonal és király-aktivitás",
        en: "Caro-Kann Endgame 3: Carlsbad c-File Rook Conversion",
      },
      eloTier: "1400–1800",
      fen: "2r3k1/1p3ppp/p3p3/3p4/3P4/1P2P2P/P4PP1/4R1K1 b - - 0 30",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "A Csereváltozat jellegzetes bástyavégjátéka: a c-vonal feletti uralom és a gyorsabb király-centralizáció dönt. Tanuld meg aktív bástyával megnyerni!",
        en: "A classic Exchange Caro-Kann rook endgame: controlling the c-file and activating your king decides the game.",
      },
      keyRules: [
        { hu: "Tartsd aktívan a bástyádat (pl. ...Rc2! betörés a 2. sorra, ha Világos cserél vagy passzív)!", en: "Keep your rook active — invade the 2nd rank (...Rc2!) whenever possible!" },
        { hu: "Végjátékban a király harci figura — hozd előre ...Kf8-e7-d6!", en: "The king is a fighting piece in the endgame — march ...Kf8-e7-d6!" },
      ],
      recommendedElo: 1250,
      arrows: [{ orig: "c8", dest: "c2", brush: "green" }],
    },
  ];

  return {
    slug: "caro-kann-defense",
    masterclassTier: "golden-12",
    overviewHu:
      "A Caro-Kann védelem (1.e4 c6) a világ egyik legmegbízhatóbb, hibátlan szerkezetű fekete repertoárja 600-tól egészen a nagymesteri szintig. Ellentétben a Francia védelemmel, itt a világosmezős c8 futód nem marad bezárva — a szilárd d5 központodra építve nyugodtan állod ki Világos támadásait, majd a ...c5 áttöréssel és fölényes végjátékkal nyersz.",
    keyIdeasHu: [
      "A 2...d5 lépéssel minden 2. lépésben azonnal megtámadod Világos centrumát (2.Bc4-re tempót is nyersz!).",
      "Az Előretörés változatban (3.e5) a 3...Bf5! kihozza a futót ...e6 előtt, majd az 5...c5! szétbontja Világos d4 bázisát.",
      "A Tal-féle 4.h4 támadásra azonnali 4...h5! a válasz — örökre megakadályozza a futó bezárását.",
      "A Fantasy (3.f3) ellen 3...dxe4! 4.fxe4 e5! robbantja fel Világos gyenge királyszárnyát.",
      "Minden figuracsere általában Sötét sziklaszilárd végjátékának kedvez!",
    ],
    commonTrapsHu: [
      "Soha ne lépj 5...Ngf6??-ot 4.Nxe4 Nd7 5.Qe2?! után — mert 6.Nd6# azonnali fojtott matt! (Előbb 5...e6!)",
      "4.h4 ellen sose lépj gépiesen 4...e6?-ot, mert 5.g4! bezárja az f5 futódat — mindig 4...h5!",
      "Panov–Botvinnikban (4.c4) ne kapkodj ...dxc4-gyel: blokádozd d5-öt és cserélj figurákat!",
    ],
    pawnStructureHu:
      "Három fő struktúra: Előretörés gyaloglánc (...c5 töréssel), Carlsbad Csere-szerkezet (c-vonal + e4 mező) és Panov IQP (d5 blokád + nyerő végjáték).",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };
}
