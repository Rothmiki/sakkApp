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
        ? `Move ${moveNo}: White plays ${res.san}, fighting for central space and initiative.`
        : `Move ${moveNo}...: Black responds ${res.san}, keeping dynamic French counterplay alive.`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, a centrális kezdeményezésért harcolva.`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, élesen tartva a francia ellenjátékot.`,
    };
  });
}

export function buildFrenchGolden() {
  const lines = [
    // 1. 600-1000 vs 2.Bc4
    {
      id: "fr-600-bc4",
      name: "vs 2.Bc4?! Amateur Bishop Move",
      nameHu: "2.Bc4?! Amatőr futólépés büntetése",
      subtitle: "Punish the #1 600–1000 mistake immediately with 2...d5!",
      subtitleHu: "A 600–1000-es szint leggyakoribb hibájának azonnali büntetése 2...d5!-tel",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "White plays Bc4 on autopilot. Hit the bishop immediately with 2...d5! — after 3.exd5 exd5, Black grabs the center with free tempo and frees the c8 bishop!",
      planSummaryHu: "Világos rutinból játssza a Bc4-et. A 2...d5! azonnal tempót nyer a futón, elfoglalja a centrumot, és még a c8 futódat is kiszabadítja!",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel nyit." },
        { san: "e6", comment: "The French Defense! Prepare a super-supported ...d5 strike.", commentHu: "Francia védelem! Előkészíted a masszív ...d5 centrum-támadást." },
        { san: "Bc4", comment: "Classic 600–1000 autopilot move — huge blunder of tempo!", commentHu: "Tipikus 600–1000-es rutin-lépés — ingyen tempót ad Sötétnek!" },
        { san: "d5", comment: "SMASH THE CENTER! Attacks both e4 and c4 at once!", commentHu: "CSAPÁS A CENTRUMRA! Egyszerre támadod az e4 gyalogot és a c4 futót!", badge: "key", arrows: [{ orig: "d5", dest: "c4", brush: "red" }, { orig: "d5", dest: "e4", brush: "green" }] },
        { san: "exd5", comment: "White captures.", commentHu: "Világos üt." },
        { san: "exd5", comment: "Recapture with tempo on c4 AND open your c8 bishop completely!", commentHu: "Tempóval ütsz vissza a futóra, ÉS teljesen kiszabadul a c8 futód!", badge: "key", arrows: [{ orig: "d5", dest: "c4", brush: "red" }] },
        { san: "Bb3", comment: "White retreats.", commentHu: "A futó kénytelen visszavonulni." },
        { san: "Nf6", comment: "Develop swiftly — Black already has a dream center and effortless equality+!", commentHu: "Gyors fejlődés — Sötét már a 4. lépésben álomállásban van!" },
      ],
    },
    // 2. 600-1000 vs 2.Qh5
    {
      id: "fr-600-qh5",
      name: "vs 2.Qh5?! Early Queen Raid",
      nameHu: "2.Qh5?! Korai vezérkaland ellen",
      subtitle: "Crushing Scholar's Mate traps with ...Nf6 and ...d5!",
      subtitleHu: "A korai vezértámadás szétverése ...Nf6-tal és ...d5-tel",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "trap",
      planSummary: "Because your e6 pawn already blocks f7, 2.Qh5 does nothing! Develop 2...Nf6 kicking the queen and immediately strike 3...d5!",
      planSummaryHu: "Mivel az e6 gyalog eleve lezárja az f7-et, 2.Qh5 teljesen hatástalan! A 2...Nf6 tempóval űzi a vezért, majd 3...d5! elveszi a centrumot.",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense — f7 is already completely shielded from Bc4!", commentHu: "Francia védelem — az f7 pont már védve van!" },
        { san: "Qh5", comment: "Beginner Scholar's Mate attempt.", commentHu: "Kezdő susztermatt-próbálkozás." },
        { san: "Nf6", comment: "Develop with instant tempo on the queen AND attack e4!", commentHu: "Azonnali fejlődés tempóval a vezérre ÉS támadás az e4 gyalogra!", badge: "key", arrows: [{ orig: "f6", dest: "h5", brush: "red" }] },
        { san: "Qf3", comment: "White guards e4.", commentHu: "Világos védi e4-et." },
        { san: "d5", comment: "Strike the center while White's queen blocks the g1 knight!", commentHu: "Támadd a centrumot, amíg Világos vezére útban áll az f3 mezőn!", badge: "idea" },
        { san: "exd5", comment: "White trades.", commentHu: "Világos cserél." },
        { san: "exd5", comment: "Huge center, free c8 bishop, massive development lead!", commentHu: "Hatalmas centrum, szabad c8 futó, óriási fejlődési előny!" },
      ],
    },
    // 3. 600-1000 vs 2.e5?
    {
      id: "fr-600-early-e5",
      name: "vs 2.e5? Premature Pawn Push",
      nameHu: "2.e5? Elhamarkodott gyalogtolás ellen",
      subtitle: "Punishing 2.e5 without d4 using immediate 2...d6 or 2...c5!",
      subtitleHu: "A d4 nélküli 2.e5 büntetése azonnali 2...c5!-tel és ...d6-tal",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "When White pushes 2.e5 before playing d4, strike immediately with 2...d6! or 2...c5! White's e5 pawn has zero support and falls apart.",
      planSummaryHu: "Ha Világos d4 nélkül tolja előre e5-öt, a 2...c5! és ...d6! azonnal szétbontja a gyenge e5 gyalogot.",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "e5", comment: "Premature! White forgets to support e5 with d4.", commentHu: "Elhamarkodott! Világos elfelejtette d4-gyel megtámasztani e5-öt." },
        { san: "d6", comment: "Attack e5 right away! Unlike 1.e4 e6 2.d4 d5 3.e5, White has no d4 support!", commentHu: "Azonnal támadd meg az e5 gyalogot! d4 nélkül nem tudja megtartani!", badge: "key", arrows: [{ orig: "d6", dest: "e5", brush: "red" }] },
        { san: "exd6", comment: "White trades.", commentHu: "Világos kénytelen cserélni." },
        { san: "Bxd6", comment: "Free central development — Black controls the entire board!", commentHu: "Ingyen fejlődés a centrumba — Sötét már egyenlített és kezdeményez!" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Nf6", comment: "Next come ...O-O, ...c5, and ...Nc6 — effortless advantage!", commentHu: "Jön ...O-O, ...c5 és ...Nc6 — sima, aktív játék!" },
      ],
    },
    // 4. 1000-1400 Advance Mainline
    {
      id: "fr-1000-advance",
      name: "Advance Mainline (3.e5 c5! 4.c3 Nc6 5.Nf3 Qb6)",
      nameHu: "Előretörés főváltozat (3.e5 c5! 4.c3 Nc6 5.Nf3 Qb6)",
      subtitle: "Relentless war on White's d4 base — the #1 French blueprint!",
      subtitleHu: "Könyörtelen támadás Világos d4-es bázisa ellen — a Francia fő terve!",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Against 3.e5, ALWAYS smash the base with 3...c5! Pile up with ...Nc6, ...Qb6, ...Nh6-f5 (or ...Bd7), and crush White's d4 pawn!",
      planSummaryHu: "A 3.e5 ellen MINDIG 3...c5!-tel támadd a d4 bázist! Sorakoztasd fel a ...Nc6, ...Qb6 és ...Nh6-f5 erőket, amíg d4 összeroppan!",
      moves: [
        { san: "e4", comment: "White opens 1.e4.", commentHu: "Világos 1.e4-gyel nyit." },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "Center control.", commentHu: "Centrum." },
        { san: "d5", comment: "Challenge e4.", commentHu: "Ütés e4-re." },
        { san: "e5", comment: "The Advance Variation — the #1 club weapon against the French.", commentHu: "Az Előretörés változat — a klubjátékosok leggyakoribb választása." },
        { san: "c5", comment: "THE GOLDEN FRENCH MOVE! Attack the d4 base of White's pawn chain immediately!", commentHu: "A FRANCIA ARANYLÉPÉSE! Azonnal a d4 bázist támadod, mert ha d4 elesik, e5 is megsemmisül!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
        { san: "c3", comment: "White bolsters d4.", commentHu: "Világos megerősíti d4-et." },
        { san: "Nc6", comment: "Second attacker on d4!", commentHu: "Második támadó a d4 pontra!", arrows: [{ orig: "c6", dest: "d4", brush: "green" }] },
        { san: "Nf3", comment: "White defends d4 again.", commentHu: "Világos újra védi d4-et." },
        { san: "Qb6", comment: "THIRD ATTACKER ON d4 + EYES b2! White's c1 bishop is now tied down!", commentHu: "HARMADIK TÁMADÓ d4-RE + NYOMÁS b2-N! Világos c1 futója most mozdulni sem tud!", badge: "key", arrows: [{ orig: "b6", dest: "d4", brush: "green" }, { orig: "b6", dest: "b2", brush: "blue" }] },
        { san: "a3", comment: "White prepares b4 to gain queenside space.", commentHu: "Világos b4-re készül." },
        { san: "c4", comment: "LOCK THE QUEENSIDE! Or play ...Nh6-f5! Here 6...c4 clamps down on b3 and suffocates White's queenside.", commentHu: "BEZÁROD A VEZÉRSZÁRNYAT! A 6...c4 megbénítja a b4 tervet, majd jön ...Na5-b3 vagy ...Bd7 és ...Nh6-f5!", badge: "idea" },
      ],
    },
    // 5. 1000-1400 Exchange Variation (Active!)
    {
      id: "fr-1000-exchange",
      name: "Exchange Variation (3.exd5 exd5 — Fight for the Win!)",
      nameHu: "Csereváltozat (3.exd5 exd5 — Aktív játék nyerésre!)",
      subtitle: "Never play a boring draw — Korchnoi's aggressive ...c5! & opposite-side castling",
      subtitleHu: "Felejtsd el az unalmas döntetlent — Korcsnoj agresszív ...c5! és ellentétes sánc receptje",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "White plays 3.exd5 hoping for a sleepy symmetric game. Break symmetry immediately with 4...c5! (Korchnoi) OR ...Nc6, ...Bg4, ...Qd7 and ...O-O-O!",
      planSummaryHu: "Világos unalmas szimmetriát akar. Törd meg azonnal 4...c5!-tel (mint Korcsnoj), vagy játssz ...Nc6, ...Bg4, ...Qd7 és ...O-O-O ellentétes sánccal!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "exd5", comment: "The Exchange French — super common at 1000–1600 Elo.", commentHu: "A Csereváltozat — nagyon gyakori 1000–1600 Élő között." },
        { san: "exd5", comment: "Your c8 bishop is suddenly 100% FREE!", commentHu: "A c8 futód egy csapásra 100%-osan SZABAD lett!", badge: "idea" },
        { san: "Bd3", comment: "White develops naturally.", commentHu: "Világos futót fejleszt." },
        { san: "c5", comment: "BREAK SYMMETRY IMMEDIATELY! Korchnoi's favorite move creating dynamic IQP play and crushing sleepy White players!", commentHu: "TÖRD MEG A SZIMMETRIÁT! Korcsnoj kedvenc fegyvere: azonnali éles ellenjátékot teremt!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "green" }] },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos huszárt fejleszt." },
        { san: "Nc6", comment: "Pressure d4 immediately! Follow with ...Nf6, ...c4 or ...Bg4 and rapid piece play.", commentHu: "Azonnali nyomás d4-re! Ezután ...Nf6, ...Be7/Bd6 és aktív bábujáték — semmi unalom!" },
      ],
    },
    // 6. 1000-1400 Two Knights
    {
      id: "fr-1000-two-knights",
      name: "Two Knights Attack (2.Nf3 d5 3.Nc3)",
      nameHu: "Két Huszár támadás (2.Nf3 d5 3.Nc3)",
      subtitle: "Smooth transition with 3...Nf6 4.e5 Nfd7 and the classic ...c5! strike",
      subtitleHu: "Tiszta válasz 3...Nf6 4.e5 Nfd7-tel és azonnali ...c5! ellenütéssel",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "Meet 3.Nc3 with 3...Nf6! After 4.e5 Nfd7, immediately smash the center with ...c5! and ...Nc6 — White's c3 knight blocks their own c2 pawn!",
      planSummaryHu: "A 3.Nc3 ellen 3...Nf6! a tiszta válasz. 4.e5 Nfd7 után azonnal üss ...c5!-tel — Világos c3 huszárja blokkolja a saját c2 gyalogját, így nem tudja c3-mal védeni d4-et!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "Nf3", comment: "Two Knights setup.", commentHu: "Két huszár felállás." },
        { san: "d5", comment: "Strike the center.", commentHu: "Centrum-támadás." },
        { san: "Nc3", comment: "White defends e4 without d4.", commentHu: "Világos d4 nélkül védi e4-et." },
        { san: "Nf6", comment: "Attack e4 and provoke 4.e5!", commentHu: "Támadd e4-et és provokáld ki a 4.e5-öt!", badge: "key" },
        { san: "e5", comment: "White gains space.", commentHu: "Világos térelőnyt szerez." },
        { san: "Nfd7", comment: "Classic French retreat — clears the way for ...c5 and ...f6!", commentHu: "Klasszikus francia visszavonulás: utat nyit a ...c5 és ...f6 töréseknek!", badge: "idea" },
        { san: "d4", comment: "White finally supports e5.", commentHu: "Világos végül megtámasztja e5-öt." },
        { san: "c5", comment: "BOOM! Because White already has a knight on c3, they CANNOT defend d4 with c3!", commentHu: "BUMM! Mivel a huszár már c3-on áll, Világos NEM tud c3-mal védekezni — hatalmas nyomás d4-en!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
      ],
    },
    // 7. 1400-1800 Tarrasch Mainline
    {
      id: "fr-1400-tarrasch",
      name: "Tarrasch Variation (3.Nd2 c5!)",
      nameHu: "Tarrasch-változat (3.Nd2 c5!)",
      subtitle: "Neutralizing 3.Nd2 immediately with Korchnoi's 3...c5! strike",
      subtitleHu: "A 3.Nd2 azonnali ellensúlyozása a dinamikus 3...c5! lépéssel",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "White plays 3.Nd2 to avoid the Winawer pin (3...Bb4). Punish the passive d2 knight immediately with 3...c5! — after 4.exd5 exd5, Black plays active IQP chess with zero bad bishop!",
      planSummaryHu: "Világos 3.Nd2-vel kikerüli a Winawer kötést, de a huszár passzívan elzárja a c1 futót. Azonnali 3...c5!-tel büntetsz: 4.exd5 exd5 után kiszabadul a c8 futód és dinamikus játékot kapsz!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nd2", comment: "The Tarrasch Variation — solid, avoids 3...Bb4.", commentHu: "A Tarrasch-változat: kikerüli a Winawer kötést, de elzárja a c1 futót." },
        { san: "c5", comment: "THE MOST PRINCIPLED RESPONSE! Strike the center while White's pieces are tangled!", commentHu: "A LEGELVISEBB VÁLASZ! Azonnal támadd a centrumot, amíg Világos figurái akadályozzák egymást!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "green" }] },
        { san: "exd5", comment: "White opens the e-file.", commentHu: "Világos nyitja az e-vonalat." },
        { san: "exd5", comment: "Your c8 bishop is FREE! You accept an active IQP for rapid development.", commentHu: "A c8 futód SZABAD! Dinamikus figurajátékot kapsz a d5 gyalog körül.", badge: "idea" },
        { san: "Ngf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Nc6", comment: "Active development — if 6.Bb5 Bd6 7.O-O Nge7, Black stands completely equal with active pieces!", commentHu: "Aktív fejlesztés! 6.Bb5-re ...Bd6 és ...Nge7 tökéletes kényelmet és kezdeményezést ad." },
      ],
    },
    // 8. 1400-1800 Classical Steinitz
    {
      id: "fr-1400-steinitz",
      name: "Classical Steinitz (3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5!)",
      nameHu: "Klasszikus Steinitz (3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5!)",
      subtitle: "Double undermining: smash White's giant center with ...c5 AND ...f6!",
      subtitleHu: "Kettős aláaknázás: Világos óriás centrumának szétverése ...c5-tel ÉS ...f6-tal",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "White builds a huge pawn wall (d4-e5-f4). Never wait passively! Attack the base with 5...c5, add ...Nc6 and ...Qb6, and later strike the apex with ...f6!",
      planSummaryHu: "Világos hatalmas gyalogfalat épít (d4-e5-f4). Ne várakozz passzívan: 5...c5, ...Nc6, ...Qb6 támadja a bázist, majd ...f6 szétszakítja a csúcsot!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "Classical French.", commentHu: "Klasszikus Francia." },
        { san: "Nf6", comment: "Challenge e4 directly.", commentHu: "Közvetlen támadás e4 ellen." },
        { san: "e5", comment: "Steinitz Variation — kicking the knight.", commentHu: "Steinitz-változat: elűzi a huszárt." },
        { san: "Nfd7", comment: "Tuck the knight to d7 — preparing both ...c5 and ...f6!", commentHu: "Klasszikus visszavonulás: nyitva marad az f-gyalog és a c-gyalog útja!", badge: "key" },
        { san: "f4", comment: "White reinforces e5 massively.", commentHu: "Világos masszívan megtámasztja e5-öt." },
        { san: "c5", comment: "STRIKE IMMEDIATELY! Attack d4 before White finishes developing!", commentHu: "AZONNALI ÜTÉS! Támadd d4-et, mielőtt Világos befejezi a fejlődést!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
        { san: "Nf3", comment: "White defends d4.", commentHu: "Világos védi d4-et." },
        { san: "Nc6", comment: "Pressure d4! Next come ...Qb6 or ...Be7, ...O-O, and the knockout ...f6! break.", commentHu: "Nyomás d4-re! Jön ...Be7, ...O-O, ...Qb6 és a döntő ...f6! ellenütés." },
      ],
    },
    // 9. 1400-1800 Classical 4.Bg5 Burn
    {
      id: "fr-1400-burn",
      name: "vs Classical 4.Bg5 — The Burn Variation (4...dxe4)",
      nameHu: "Klasszikus 4.Bg5 ellen — Burn-változat (4...dxe4)",
      subtitle: "Clean, tactical counterplay without passive suffering",
      subtitleHu: "Tiszta, aktív ellenjáték a 4.Bg5 kötés ellen",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Against 4.Bg5, relieve central tension with 4...dxe4 5.Nxe4 Be7! Trade off pieces cleanly, win the bishop pair or open lines with ...c5!",
      planSummaryHu: "A 4.Bg5 ellen a 4...dxe4 5.Nxe4 Be7! tiszta egyszerűsítéssel szünteti meg a nyomást, majd ...Nd7 és ...c5 aktív ellenjátékot ad.",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "3.Nc3", commentHu: "3.Nc3" },
        { san: "Nf6", comment: "Classical move.", commentHu: "Klasszikus válasz." },
        { san: "Bg5", comment: "White pins the knight fiercely.", commentHu: "Világos élesen átköti a huszárt." },
        { san: "dxe4", comment: "The Burn Variation! Forces White's knight to e4 and prepares ...Be7.", commentHu: "A Burn-változat! Letisztázza a centrumot és előkészíti a békés ...Be7-et.", badge: "key" },
        { san: "Nxe4", comment: "White recaptures.", commentHu: "Világos visszaüt." },
        { san: "Be7", comment: "Break the pin calmly!", commentHu: "Nyugodtan feloldod az átkötést!" },
        { san: "Bxf6", comment: "White trades to avoid ...Nxe4.", commentHu: "Világos cserél." },
        { san: "Bxf6", comment: "You keep the bishop pair and play ...O-O, ...Nd7, and ...c5! Rock-solid counterplay!", commentHu: "Megtartod a futópárt, majd ...O-O, ...Nd7 és ...c5 kiváló ellenjátékot ad!", badge: "idea" },
      ],
    },
    // 10. 1400-1800 Milner-Barry Gambit Refutation (TRAP!)
    {
      id: "fr-1400-milner-barry",
      name: "Trap Defense: Refuting the Milner-Barry Gambit!",
      nameHu: "Csapda-védelem: A Milner-Barry csel cáfolata!",
      subtitle: "Avoid the infamous Bb5+! queen discovery trap and win a clean pawn!",
      subtitleHu: "Kerüld el a hírhedt Bb5+! vezérvesztő csapdát és nyerj tiszta gyalogot!",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "trap",
      planSummary: "After 6.Bd3 cxd4 7.cxd4, NEVER grab 7...Nxd4?? 8.Nxd4 Qxd4?? because 9.Bb5+! wins your queen! Play 7...Bd7! first — NOW you truly threaten ...Nxd4!",
      planSummaryHu: "6.Bd3 cxd4 7.cxd4 után SOHA ne üss 7...Nxd4?? 8.Nxd4 Qxd4??-et, mert 9.Bb5+! felfedett sakkal viszi a vezéred! Előbb 7...Bd7! — ez megvédi a b5-öt és VALÓBAN fenyegeti d4-et!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "e5", comment: "Advance Variation.", commentHu: "Előretörés." },
        { san: "c5", comment: "Attack d4.", commentHu: "Támadás d4 ellen." },
        { san: "c3", comment: "Support d4.", commentHu: "d4 védelme." },
        { san: "Nc6", comment: "Add pressure.", commentHu: "További nyomás d4-re." },
        { san: "Nf3", comment: "Develop.", commentHu: "Fejlődés." },
        { san: "Qb6", comment: "Classic triple pressure on d4.", commentHu: "Háromszoros nyomás d4-en." },
        { san: "Bd3", comment: "THE FAMOUS TRAP! White offers d4 as bait — if 6...cxd4 7.cxd4 Nxd4? 8.Nxd4 Qxd4?? 9.Bb5+! wins your queen!", commentHu: "A HÍRES CSAPDA! Világos felkínálja d4-et: ha 6...cxd4 7.cxd4 Nxd4? 8.Nxd4 Qxd4??, akkor 9.Bb5+! felfedéssel leüti a vezéredet!", badge: "trap", arrows: [{ orig: "d3", dest: "b5", brush: "red" }] },
        { san: "cxd4", comment: "Capture once cleanly.", commentHu: "Egyszer nyugodtan leütöd." },
        { san: "cxd4", comment: "Now comes the moment of truth...", commentHu: "Most jön az igazság pillanata..." },
        { san: "Bd7", comment: "GENIUS PROPHYLAXIS! Blocks the a4–e8 diagonal so Bb5+ is no longer a discovery — NOW ...Nxd4 is a real threat!", commentHu: "ZSEINÁLIS PROFILAXIS! Elzárja az a4–e8 átlót, így nincs többé Bb5+ felfedés — MOST már valóban lóg a d4 gyalog!", badge: "brilliant", highlights: [{ square: "d7", brush: "green" }], arrows: [{ orig: "c6", dest: "d4", brush: "green" }] },
      ],
    },
    // 11. 1400-1800 vs KIA
    {
      id: "fr-1400-kia",
      name: "vs King's Indian Attack (2.d3 d5 3.Nd2 c5!)",
      nameHu: "Királyindiai támadás (KIA) ellen (2.d3 d5 3.Nd2 c5!)",
      subtitle: "Outracing White's kingside storm on the queenside",
      subtitleHu: "Hogyan előzd meg a vezérszárnyon Világos királyszárnyi rohamát",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "White wants a slow kingside attack with g3, Bg2, O-O, Re1, e5. Grab massive queenside space immediately with ...c5, ...Nc6, ...Bd6, ...Nge7, and ...b5!",
      planSummaryHu: "Világos lassú királyszárnyi támadást épít (g3, Bg2, Re1, e5). Foglalj azonnal hatalmas teret a vezérszárnyon ...c5, ...Nc6, ...Bd6 és ...b5-tel!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d3", comment: "King's Indian Attack — Fischer's favorite anti-French system.", commentHu: "Királyindiai támadás (KIA) — Fischer híres rendszere a Francia ellen." },
        { san: "d5", comment: "Claim the center immediately.", commentHu: "Azonnal foglalj centrumot." },
        { san: "Nd2", comment: "White prepares Ngf3, g3, Bg2.", commentHu: "Világos készül a Ngf3, g3, Bg2 felállásra." },
        { san: "c5", comment: "Seize queenside space right away!", commentHu: "Azonnal szerezz teret a vezérszárnyon!", badge: "key" },
        { san: "Ngf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Nc6", comment: "Control d4 and e5.", commentHu: "Kontrolláld d4-et és e5-öt." },
        { san: "g3", comment: "White prepares fianchetto.", commentHu: "Fianchetto előkészítés." },
        { san: "Nf6", comment: "Develop cleanly, then ...Be7, ...O-O, and ...b5! — your queenside attack hits FIRST!", commentHu: "Tiszta fejlődés, utána ...Be7, ...O-O és ...b5! — a te vezérszárnyi támadásod ér oda előbb!", badge: "idea", arrows: [{ orig: "b7", dest: "b5", brush: "green" }] },
      ],
    },
    // 12. 1800-2000+ Winawer Mainline
    {
      id: "fr-1800-winawer",
      name: "Winawer Mainline (3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+)",
      nameHu: "Winawer főváltozat (3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+)",
      subtitle: "Botvinnik's fighting weapon: shatter White's pawn structure permanently!",
      subtitleHu: "Botvinnik harcos főfegyvere: Világos gyalogszerkezetének végleges szétzúzása!",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Pin c3 with 3...Bb4! Trade on c3 to inflict permanent doubled c-pawns, then target c4 and d4 with ...Ne7, ...Qa5, ...Ba4, and ...Nbc6!",
      planSummaryHu: "A 3...Bb4! átköti c3-at, majd 5...Bxc3+ végleg megkettőzi Világos c-gyalogjait! Ezután ...Ne7, ...Qa5 és ...Ba4 célba veszi a c4 és a3 mezőket.",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "White's most critical test.", commentHu: "Világos legkeményebb próbája." },
        { san: "Bb4", comment: "THE WINAWER! Unbalanced, combative, feared even by World Champions!", commentHu: "A WINAWER-VÁLTOZAT! Éles, aszimmetrikus, világbajnokok kedvenc harci fegyvere!", badge: "key", arrows: [{ orig: "b4", dest: "e1", brush: "green" }] },
        { san: "e5", comment: "White grabs space.", commentHu: "Világos teret nyer." },
        { san: "c5", comment: "Immediate base strike!", commentHu: "Azonnali ütés a d4 bázisra!", badge: "key" },
        { san: "a3", comment: "White forces the decision.", commentHu: "Világos döntésre kényszeríti a futót." },
        { san: "Bxc3+", comment: "Shatter White's queenside pawns permanently!", commentHu: "Véglegesen szétzúzod Világos vezérszárnyi gyalogszerkezetét!", badge: "idea" },
        { san: "bxc3", comment: "White gets the bishop pair, Black gets long-term structural targets.", commentHu: "Világos megkapja a futópárt, de kettős c-gyalogjai örök célpontok maradnak." },
        { san: "Ne7", comment: "Avoids Qg4 pinning f6 and prepares ...Qc7, ...b6, ...Ba6 trading off the bad bishop!", commentHu: "Elkerüli a Qg4 gondokat, és előkészíti a ...b6, ...Ba6 tervet a rossz futó lecserélésére!", badge: "key" },
      ],
    },
    // 13. 1800-2000+ Winawer Poisoned Pawn
    {
      id: "fr-1800-winawer-qg4",
      name: "Winawer Poisoned Pawn (7.Qg4 Qc7! 8.Qxg7 Rg8)",
      nameHu: "Winawer Méreg-gyalog (7.Qg4 Qc7! 8.Qxg7 Rg8)",
      subtitle: "Sacrificing g7 for explosive central counterplay and open g-file!",
      subtitleHu: "A g7 gyalog feláldozása robbanékony ellenjátékért a centrumban és a g-vonalon",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "When White plays 7.Qg4 attacking g7, DON'T panic! Counter-attack c3/e5 with 7...Qc7! After 8.Qxg7 Rg8 9.Qxh7 cxd4, Black shreds White's center!",
      planSummaryHu: "A 7.Qg4 ellen NE pánikolj! A 7...Qc7! ellentámadja c3-at és e5-öt, majd 8.Qxg7 Rg8 9.Qxh7 cxd4! szétveri Világos centrumát!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French.", commentHu: "Francia." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "3.Nc3", commentHu: "3.Nc3" },
        { san: "Bb4", comment: "Winawer.", commentHu: "Winawer." },
        { san: "e5", comment: "4.e5", commentHu: "4.e5" },
        { san: "c5", comment: "4...c5", commentHu: "4...c5" },
        { san: "a3", comment: "5.a3", commentHu: "5.a3" },
        { san: "Bxc3+", comment: "5...Bxc3+", commentHu: "5...Bxc3+" },
        { san: "bxc3", comment: "6.bxc3", commentHu: "6.bxc3" },
        { san: "Ne7", comment: "6...Ne7", commentHu: "6...Ne7" },
        { san: "Qg4", comment: "The sharpest test in chess! Attacks g7 immediately.", commentHu: "A sakk egyik legélesebb tesztje: azonnali támadás g7 ellen!" },
        { san: "Qc7", comment: "POISONED PAWN COUNTER! Leaves g7 as bait while eyeing c3, e5, and castling queenside!", commentHu: "MÉREG-GYALOG ELLENJÁTÉK! Odaadod g7-et, miközben célba veszed c3-at és e5-öt!", badge: "brilliant" },
        { san: "Qxg7", comment: "White grabs g7.", commentHu: "Világos mohón leüti g7-et." },
        { san: "Rg8", comment: "Hit the queen and seize the g-file!", commentHu: "Tempó a vezérre és a nyitott g-vonal elfoglalása!", badge: "key" },
        { san: "Qxh7", comment: "White takes h7 too — now White's queen is far away from the center!", commentHu: "Világos vezére elkalandozott a tábla szélére!" },
        { san: "cxd4", comment: "SHATTER THE CENTER! Threatening ...Qxc3+ forking king and rook!", commentHu: "SZÉTVERED A CENTRUMOT! Fenyeget a gyilkos ...Qxc3+ király-bástya villa!", badge: "brilliant", arrows: [{ orig: "c7", dest: "c3", brush: "red" }] },
      ],
    },
    // 14. 1800-2000+ Rubinstein
    {
      id: "fr-1800-rubinstein",
      name: "Rubinstein Variation (3.Nc3 dxe4 4.Nxe4 Nd7)",
      nameHu: "Rubinstein-változat (3.Nc3 dxe4 4.Nxe4 Nd7)",
      subtitle: "Ultra-solid positional alternative when you want zero sharp theory",
      subtitleHu: "Kőszilárd pozíciós alternatíva, ha nem akarsz éles Winawer-elméletet",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "response",
      planSummary: "If you prefer calm, Caro-Kann-like solidity against 3.Nc3/3.Nd2, play 3...dxe4 4.Nxe4 Nd7, followed by ...Ngf6, ...Be7, ...O-O, and ...c5!",
      planSummaryHu: "Ha nyugodt, Caro-Kann jellegű szilárdságot szeretnél 3.Nc3 és 3.Nd2 ellen is, a 3...dxe4 4.Nxe4 Nd7 tökéletes: ...Ngf6, ...Be7, ...O-O és ...c5!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "Nc3", comment: "3.Nc3", commentHu: "3.Nc3" },
        { san: "dxe4", comment: "The Rubinstein Variation — works against BOTH 3.Nc3 and 3.Nd2!", commentHu: "A Rubinstein-változat — 3.Nc3 ÉS 3.Nd2 ellen is ugyanígy működik!", badge: "key" },
        { san: "Nxe4", comment: "White recaptures.", commentHu: "Világos visszaüt." },
        { san: "Nd7", comment: "Prepare ...Ngf6 so if White trades knights, you recapture with the d7 knight cleanly!", commentHu: "Előkészíti a ...Ngf6-ot, így huszárcsere után nem romlik el a gyalogszerkezeted!" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Ngf6", comment: "Challenge e4 immediately, then play ...Be7, ...O-O, and ...c5/b6 freeing your c8 bishop!", commentHu: "Azonnal kihívod az e4 huszárt, majd ...Be7, ...O-O és ...b6/...Bb7 vagy ...c5!" },
      ],
    },
    // 15. Trap Defense: Defeating the Greek Gift Bxh7+
    {
      id: "fr-trap-greek-gift",
      name: "Trap Defense: Stopping the Greek Gift (Bxh7+!)",
      nameHu: "Csapda-védelem: A Görög Ajándék (Bxh7+!) kivédése",
      subtitle: "The #1 tactical danger in the French — and the two simple ways to kill it!",
      subtitleHu: "A Francia védelem 1. számú taktikai veszélye — és hogyan előzd meg biztosan!",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "Never castle blindly into Bd3 + Nf3 + e5 + Qh5 without a defender on f6/f8! Either delay castling, put a knight on f8/f6, or play ...f5! blocking the d3–h7 diagonal!",
      planSummaryHu: "Soha ne sáncolj védtelenül a Bd3 + Nf3 + e5 felállásba, ha nincs védőd f6-on vagy f8-on! A ...f5! vagy ...Nf8 lépéssel egy csapásra megölöd a Görög Ajándékot!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French Defense.", commentHu: "Francia védelem." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "e5", comment: "Advance.", commentHu: "Előretörés." },
        { san: "c5", comment: "Attack d4.", commentHu: "Támadás d4-re." },
        { san: "c3", comment: "Support d4.", commentHu: "d4 védelme." },
        { san: "Nc6", comment: "Develop.", commentHu: "Fejlődés." },
        { san: "Nf3", comment: "Develop.", commentHu: "Fejlődés." },
        { san: "Bd7", comment: "Flexible development — notice Black does NOT rush ...O-O!", commentHu: "Rugalmas fejlődés — figyeld meg, hogy Sötét NEM siet a sánccal!" },
        { san: "Bd3", comment: "White aims the sniper bishop at h7, hoping for ...O-O? Bxh7+!!", commentHu: "Világos rátartja a futóját h7-re, reménykedve a ...O-O? Bxh7+!! áldozatban!", badge: "trap", arrows: [{ orig: "d3", dest: "h7", brush: "red" }] },
        { san: "Qb6", comment: "KEEP PRESSURING d4! Don't castle into the attack yet — or if castled later, play ...Nf8 or ...f5! shutting down the diagonal.", commentHu: "TÁMADD d4-ET TOVÁBB! Ne sáncolj bele a felállított támadásba — később ...f5! vagy ...Ng6/...Nf8 teljesen lezárja a h7-et!", badge: "key" },
      ],
    },
    // 16. Middlegame Plan: Solving the Bad c8 Bishop
    {
      id: "fr-mid-bad-bishop",
      name: "Middlegame Plan: Solving the Infamous c8 Bishop (...Bd7-b5!)",
      nameHu: "Középjáték-terv: A hírhedt c8-futó felszabadítása (...Bd7-b5!)",
      subtitle: "Turn your 'worst' piece into a strategic triumph in two moves!",
      subtitleHu: "Hogyan cseréld le két lépésben a „rossz francia futódat” Világos legjobb futójára!",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "middlegame",
      planSummary: "Everyone mocks the French c8 bishop — until you play ...Bd7 and ...Bb5! trading off your bad light-squared bishop for White's prized d3 attacking bishop!",
      planSummaryHu: "Mindenki a rossz c8-futót szidja a Franciában — amíg meg nem léped a ...Bd7 és ...Bb5! manővert, lecserélve Világos legjobb támadó d3 futóját!",
      moves: [
        { san: "e4", comment: "1.e4", commentHu: "1.e4" },
        { san: "e6", comment: "French.", commentHu: "Francia." },
        { san: "d4", comment: "2.d4", commentHu: "2.d4" },
        { san: "d5", comment: "2...d5", commentHu: "2...d5" },
        { san: "e5", comment: "Advance.", commentHu: "Előretörés." },
        { san: "c5", comment: "Strike d4.", commentHu: "Ütés d4-re." },
        { san: "c3", comment: "Hold d4.", commentHu: "d4 védelme." },
        { san: "Bd7", comment: "STEP 1: Prepare ...Qb6 and ...Bb5!", commentHu: "1. LÉPÉS: Előkészíted a ...Qb6 és ...Bb5! futócserét!", badge: "key", arrows: [{ orig: "d7", dest: "b5", brush: "green" }] },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Qb6", comment: "Clear the way and hit b2/d4.", commentHu: "Támadod b2-t és d4-et." },
        { san: "Bd3", comment: "White's proud attacking bishop steps out.", commentHu: "Világos büszke támadó futója kilép d3-ra." },
        { san: "Bb5", comment: "STRATEGIC MASTERSTROKE! Force the trade of your 'bad' bishop for White's 'good' bishop — Black solves all opening problems instantly!", commentHu: "STRATÉGIAI MESTERLÉPÉS! Lecseréled a „rossz” futódat Világos legjobb támadó futójára — minden francia gondod egy csapásra megszűnik!", badge: "brilliant", arrows: [{ orig: "b5", dest: "d3", brush: "green" }] },
      ],
    },
  ];

  // 3 Flores Rios Pawn Structure Guides
  const pawnStructures = [
    {
      id: "fr-ps-advance",
      name: { hu: "Francia Előretörés lánc (e5/d4 vs d5/e6)", en: "French Advance Chain (e5/d4 vs d5/e6)" },
      subtitle: { hu: "Támadás a d4 bázis ellen (...c5) + ...Bd7-b5 futócsere", en: "Attacking the d4 base (...c5) & ...Bd7-b5 bishop trade" },
      fen: fenAfter(["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6", "Nf3", "Qb6", "Be2", "Bd7"]),
      orientation: "black",
      summary: {
        hu: "Nimzowitsch híres szabálya itt él igazán: a gyalogláncot a BÁZISÁN (d4) kell támadni! Ha d4 megrendül, Világos egész e5-ös térelőnye összeomlik.",
        en: "Nimzowitsch's classic rule in action: attack a pawn chain at its BASE (d4)! Once d4 crumbles, White's entire e5 space advantage collapses.",
      },
      keyBreaks: [
        { hu: "...c5! — azonnali bázis-támadás d4 ellen", en: "...c5! — immediate base strike against d4" },
        { hu: "...f6! — másodlagos áttörés az e5 csúcs szétbontására", en: "...f6! — secondary break undermining the e5 apex" },
      ],
      whitePlans: [
        { hu: "d4 megtartása, majd királyszárnyi támadás (Bd3, f4-f5 vagy Bxh7+)", en: "Hold d4 firmly and launch a kingside attack" },
        { hu: "Vezérszárnyi térnyerés a3-b4-gyel a c5 gyalog megállítására", en: "Expand on the queenside with a3-b4" },
      ],
      blackPlans: [
        { hu: "Nyomás d4-re (...c5, ...Nc6, ...Qb6, ...Nh6-f5)", en: "Pile up on d4 (...c5, ...Nc6, ...Qb6, ...Nh6-f5)" },
        { hu: "A rossz c8 futó lecserélése ...Bd7-b5!-tel!", en: "Trade off the bad c8 bishop via ...Bd7-b5!" },
      ],
      highlights: [
        { square: "d4", brush: "red" },
        { square: "c5", brush: "green" },
        { square: "b5", brush: "blue" },
      ],
      arrows: [
        { orig: "c5", dest: "d4", brush: "green" },
        { orig: "b6", dest: "d4", brush: "green" },
        { orig: "d7", dest: "b5", brush: "blue" },
      ],
    },
    {
      id: "fr-ps-steinitz",
      name: { hu: "Klasszikus / Steinitz szerkezet (d4/e5/f4 vs d5/e6)", en: "Classical / Steinitz Chain (d4/e5/f4 vs d5/e6)" },
      subtitle: { hu: "Kettős szárny-harc: vezérszárnyi áttörés vs királyszárnyi roham", en: "Opposite-wing race: queenside counterplay vs kingside storm" },
      fen: fenAfter(["e4", "e6", "d4", "d5", "Nc3", "Nf6", "e5", "Nfd7", "f4", "c5", "Nf3", "Nc6", "Be3"]),
      orientation: "black",
      summary: {
        hu: "Klasszikus ellentétes szárnyú stratégiai csata: Világos f4-f5-tel rohamozza a királyodat, míg te ...c5, ...Qb6, ...Rc8 és a váratlan ...f6! áttöréssel szétvered a centrumát és vezérszárnyát.",
        en: "Classic opposite-wing struggle: White pushes f4-f5 on the kingside while Black shreds the center and queenside with ...c5, ...Qb6, ...Rc8, and ...f6!",
      },
      keyBreaks: [
        { hu: "...c5 és ...cxd4 — megnyitja a c-vonalat és elvonja Világos védőit", en: "...c5 and ...cxd4 — opens the c-file and drags defenders away" },
        { hu: "...f6! — szétbontja az e5 éket és megnyitja az f-vonalat a bástyádnak", en: "...f6! — shatters the e5 wedge and opens the f-file for Black's rook" },
      ],
      whitePlans: [
        { hu: "f4-f5 roham a királyszárnyon, Ne2-f4 és Qd2-g4", en: "Push f4-f5 on the kingside with Qd2 and kingside pieces" },
        { hu: "A d4 pont stabilan tartása (Ne2, c3)", en: "Reinforce d4 with Ne2 and c3" },
      ],
      blackPlans: [
        { hu: "Gyors ellenjáték a c-vonalon (...cxd4, ...Qb6, ...Rc8, ...Na5-c4)", en: "Fast c-file counterplay (...cxd4, ...Qb6, ...Rc8, ...Na5-c4)" },
        { hu: "A megfelelő pillanatban ...f6! az egész fehér centrum felrobbantására", en: "Timed ...f6! strike to blow apart White's entire pawn center" },
      ],
      highlights: [
        { square: "e5", brush: "yellow" },
        { square: "f6", brush: "green" },
        { square: "c4", brush: "blue" },
      ],
      arrows: [
        { orig: "f7", dest: "f6", brush: "green" },
        { orig: "c6", dest: "d4", brush: "red" },
      ],
    },
    {
      id: "fr-ps-winawer",
      name: { hu: "Winawer kettős c-gyalogok (c3/c2/a3 vs c5/d5)", en: "Winawer Doubled c-Pawns (c3/c2/a3 vs c5/d5)" },
      subtitle: { hu: "A megfagyasztott c4 mező és a vezérszárnyi blokád", en: "Freezing the c4 square & crushing White's queenside pawns" },
      fen: fenAfter(["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7", "Nf3", "Qa5", "Bd2", "Qa4"]),
      orientation: "black",
      summary: {
        hu: "A Winawer-struktúra a sakk egyik legizgalmasabb egyensúlytalansága: Világos futópárja dinamikus a középjátékban, de ha Sötét befagyasztja a c4 mezőt (...Qa4, ...b6, ...Ba6) és eljut a végjátékba, a c3/c2/a3 gyalogok halálos célpontok!",
        en: "One of chess's richest imbalances: White's bishop pair is dangerous in the middlegame, but if Black freezes c4 (...Qa4, ...b6, ...Ba6) and reaches the endgame, White's c3/c2/a3 pawns drop like ripe fruit!",
      },
      keyBreaks: [
        { hu: "...c4! — ha lezárod a vezérszárnyat, Világos c3/a3 gyalogjai örökre rögzülnek", en: "...c4! — clamping down on the queenside freezes White's c3/a3 targets forever" },
        { hu: "...f6 — az e5 ék aláásása, amikor a királyod már biztonságban van", en: "...f6 — undermining e5 once Black's king is safe" },
      ],
      whitePlans: [
        { hu: "Királyszárnyi támadás a sötét mezőkön (Qg4, h4-h5, Bd3) a hiányzó f8 futó miatt", en: "Attack the dark squares on the kingside (Qg4, h4-h5) exploiting Black's missing f8 bishop" },
        { hu: "c3-c4 gyalogáttörés a kettős gyalogok felszámolására", en: "Break with c3-c4 to dissolve the doubled pawns" },
      ],
      blackPlans: [
        { hu: "c4 blokkolása (...Qa4, ...Na5, ...Ba4) és a világosmezős futók cseréje (...b6, ...Ba6!)", en: "Blockade c4 (...Qa4, ...Na5, ...Ba4) and trade bad bishop via ...b6, ...Ba6!" },
        { hu: "Vezércsere és átmenet nyert végjátékba a gyenge c-gyalogok ellen", en: "Trade queens into a winning endgame against the crippled queenside" },
      ],
      highlights: [
        { square: "c3", brush: "red" },
        { square: "c4", brush: "green" },
        { square: "a6", brush: "blue" },
      ],
      arrows: [
        { orig: "c8", dest: "a6", brush: "blue" },
        { orig: "a4", dest: "c2", brush: "red" },
      ],
    },
  ];

  // 4 Interactive Middlegame Decision Quizzes
  const decisionQuizzes = [
    {
      id: "fr-quiz-milner-bd7",
      title: { hu: "Kvíz 1: Ne veszítsd el a vezéred a Milner-Barry csapdában!", en: "Quiz 1: Don't Drop Your Queen in the Milner-Barry Trap!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6", "Nf3", "Qb6", "Bd3", "cxd4", "cxd4"]),
      orientation: "black",
      prompt: {
        hu: "Ha most mohón 7...Nxd4?? 8.Nxd4 Qxd4??-et játszol, 9.Bb5+! elveszi a vezéred! Melyik profi profilaktikus lépés teszi valódivá a ...Nxd4 fenyegetést?",
        en: "Grabbing 7...Nxd4?? walks into 8.Nxd4 Qxd4?? 9.Bb5+! winning your queen! Which clever prophylactic move makes ...Nxd4 a real threat?",
      },
      acceptedMoves: ["Bd7", "c8d7"],
      bestMoveSan: "Bd7",
      hint: {
        hu: "Zárd el a d3–b5–e8 átlót a világosmezős futóddal!",
        en: "Block the a4–e8 diagonal with your c8 bishop!",
      },
      explanation: {
        hu: "7...Bd7! tökéletesen blokkolja a Bb5+ felfedett sakkot — most már Világos kénytelen védeni d4-et (vagy gyalogot veszíteni)!",
        en: "7...Bd7! blocks the Bb5+ discovery completely — now ...Nxd4 is genuinely threatened!",
      },
      arrows: [{ orig: "c8", dest: "d7", brush: "green" }],
    },
    {
      id: "fr-quiz-bad-bishop-bb5",
      title: { hu: "Kvíz 2: Szabadulj meg a rossz francia futótól!", en: "Quiz 2: Trade Off Your 'Bad' French Bishop!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Bd7", "Nf3", "Qb6", "Bd3"]),
      orientation: "black",
      prompt: {
        hu: "Világos büszke d3 futója támadja a királyszárnyadat. Melyik stratégiai mesterlépéssel kényszeríted ki a rossz futód lecserélését?",
        en: "White's proud d3 bishop eyes your kingside. Which classic strategic stroke forces the trade of your 'bad' light-squared bishop?",
      },
      acceptedMoves: ["Bb5", "d7b5"],
      bestMoveSan: "Bb5",
      hint: {
        hu: "Lépj a d7 futóval egyenesen a d3 futóval szembe!",
        en: "Plant your d7 bishop directly opposite White's d3 bishop!",
      },
      explanation: {
        hu: "6...Bb5! az egyik legszebb pozíciós motívum a Francia védelemben: eltünteted Világos legjobb támadó bábuját, és megoldod a c8 futód sorsát!",
        en: "6...Bb5! is one of the finest positional themes in the French: trading your worst piece for White's best attacking bishop!",
      },
      arrows: [{ orig: "d7", dest: "b5", brush: "green" }, { orig: "b5", dest: "d3", brush: "blue" }],
    },
    {
      id: "fr-quiz-exchange-c5",
      title: { hu: "Kvíz 3: Hogyan kerüld el az unalmas Csere-Franciát?", en: "Quiz 3: Shatter the Boring Exchange French!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "e6", "d4", "d5", "exd5", "exd5", "Bd3"]),
      orientation: "black",
      prompt: {
        hu: "Világos 3.exd5-tel békés szimmetriát remél. Melyik agresszív Korcsnoj-féle gyaloglépéssel robbantod meg azonnal a szimmetriát?",
        en: "White played the Exchange French hoping for quiet symmetry. Which aggressive Korchnoi pawn strike breaks the symmetry immediately?",
      },
      acceptedMoves: ["c5", "c7c5", "Nc6", "b8c6"],
      bestMoveSan: "c5",
      hint: {
        hu: "Támadd meg azonnal Világos d4 gyalogját!",
        en: "Strike White's d4 pawn right away!",
      },
      explanation: {
        hu: "4...c5! azonnal dinamikus, aszimmetrikus játékot teremt — pontosan ahogy Korcsnoj 14 lépésben szétverte Tatait!",
        en: "4...c5! instantly creates dynamic, asymmetric fighting chess — exactly how Korchnoi crushed Tatai in 14 moves!",
      },
      arrows: [{ orig: "c7", dest: "c5", brush: "green" }],
    },
    {
      id: "fr-quiz-f6-break",
      title: { hu: "Kvíz 4: A második áttörés — bontsd szét az e5 csúcsot!", en: "Quiz 4: The Second Break — Undermine the e5 Apex!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "e6", "d4", "d5", "Nc3", "Nf6", "e5", "Nfd7", "f4", "c5", "Nf3", "Nc6", "Be3", "Be7", "Qd2", "O-O", "Be2"]),
      orientation: "black",
      prompt: {
        hu: "Már megtámadtad d4-et ...c5-tel, és biztonságban sáncoltál. Melyik klasszikus gyalogtöréssel bontod meg most Világos e5-ös ékét és nyitod meg az f-vonalat?",
        en: "You've already hit d4 with ...c5 and castled safely. Which second thematic break now undermines White's e5 wedge and opens the f-file?",
      },
      acceptedMoves: ["f6", "f7f6"],
      bestMoveSan: "f6",
      hint: {
        hu: "Támadd meg az e5 gyalogot az f-gyalogoddal!",
        en: "Strike the e5 pawn with your f-pawn!",
      },
      explanation: {
        hu: "9...f6! a Francia védelem második szuper-áttörése: megbontja az e5 csúcsot és életre kelti az f8 bástyádat!",
        en: "9...f6! is the French Defense's second signature pawn break — undermining e5 and unleashing your f8 rook!",
      },
      arrows: [{ orig: "f7", dest: "f6", brush: "green" }],
    },
  ];

  // 2 Complete Verified Historic Master Model Games
  const korchnoiSans = [
    "e4","e6","d4","d5","exd5","exd5","Bd3","c5","Nf3","Nc6",
    "Qe2+","Be7","dxc5","Nf6","h3","O-O","O-O","Bxc5","c3","Re8",
    "Qc2","Qd6","Nbd2","Qg3","Bf5","Re2","Nd4","Nxd4"
  ];

  const smyslovBotvinnikSans = [
    "e4","e6","d4","d5","Nc3","Bb4","a3","Bxc3+","bxc3","dxe4",
    "Qg4","Nf6","Qxg7","Rg8","Qh6","c5","Ne2","Rg6","Qe3","Nc6",
    "dxc5","Ng4","Qxe4","Qd1+","Kxd1","Nxf2+","Ke1","Nxe4","Nf4","Rg8",
    "Bd3","Nxc5","Bxh7","Rh8","Bd3","Nxd3+","cxd3","Bd7","Be3","O-O-O",
    "Kf2","e5","Ne2","Bg4","h3","Bh5","d4","Bxe2","Kxe2","exd4",
    "cxd4","Nxd4+","Kf2","b6","Rhd1","Ne6","Rac1+","Kb7","Rxd8","Rxd8",
    "h4","Rh8","g3","b5","Kf3","a5","Ke4","Re8","Kf3","Rh8",
    "Rc3","f5","Rd3","Kc6","Bd2","Ra8","Bc3","Kc5","Be5","b4",
    "axb4+","axb4","Rd6","Ra3+","Kf2","Ng5","hxg5","Re3","Bf4","Re7",
    "Rd1","b3"
  ];

  const modelGames = [
    {
      id: "fr-model-korchnoi-1978",
      title: {
        hu: "Tatai – Korcsnoj (Beersheba, 1978) • 14 lépéses Csere-Francia mészárlás!",
        en: "Tatai vs Korchnoi (Beersheba, 1978) • 14-Move Exchange French Demolition!",
      },
      white: "Stefano Tatai",
      black: "Viktor Korchnoi",
      event: "Beersheba International",
      year: 1978,
      result: "0-1",
      eco: "C01",
      orientation: "black",
      summary: {
        hu: "A legjobb bizonyíték arra, hogy a Csere-Francia egyáltalán nem unalmas: Korcsnoj 4...c5!-tel éles játékot vállal, majd a villámgyors ...Qd6-g3! és ...Re2! kombinációval 14 lépésben szétveri az olasz nemzetközi mestert!",
        en: "Ultimate proof that the Exchange French is anything but dull: Korchnoi breaks symmetry on move 4 with 4...c5! and unleashes a dazzling ...Qd6-g3! and ...Re2! assault in just 14 moves!",
      },
      keyMoveIndices: [7, 21, 23, 25, 27],
      moves: buildAnnotatedGame(korchnoiSans, {
        7: {
          en: "4...c5! Instant asymmetry — Korchnoi refuses a sleepy symmetrical game!",
          hu: "4...c5! Azonnali aszimmetria — Korcsnoj hallani sem akar unalmas szimmetriáról!",
          badge: "key",
          arrows: [{ orig: "c5", dest: "d4", brush: "green" }],
        },
        21: {
          en: "11...Qd6! Preparing the lethal ...Qg3 invasion exploiting the pinned f2 pawn!",
          hu: "11...Qd6! Előkészíti a halálos ...Qg3 betörést, kihasználva a c5 futó f2-re mért átkötését!",
          badge: "idea",
          arrows: [{ orig: "d6", dest: "g3", brush: "red" }, { orig: "c5", dest: "g1", brush: "green" }],
        },
        23: {
          en: "12...Qg3!! BRILLIANT! The queen cannot be captured because f2 is pinned to the king by the c5 bishop! Threatening ...Bxh3 and ...Qxg2#!",
          hu: "12...Qg3!! ZSENIÁLIS! A vezér üthetetlen, mert a c5 futó átköti az f2 gyalogot — és fenyeget ...Bxh3 meg a matt g2-n!",
          badge: "brilliant",
          arrows: [{ orig: "c5", dest: "g1", brush: "red" }, { orig: "g3", dest: "g2", brush: "red" }],
        },
        25: {
          en: "13...Re2!! DOUBLE ATTACK ON f2! White's position collapses immediately.",
          hu: "13...Re2!! BÁSTYABETÖRÉS A 2. SORRA! Az f2 pont védhetetlenül összeroppan.",
          badge: "brilliant",
          arrows: [{ orig: "e2", dest: "f2", brush: "red" }],
        },
        27: {
          en: "14...Nxd4! 0–1! White resigned: after 15.cxd4 Bxd4, f2 falls with checkmate!",
          hu: "14...Nxd4! 0–1! Világos feladta: 15.cxd4 Bxd4 után az f2 pont és a király megsemmisül!",
          badge: "brilliant",
        },
      }),
    },
    {
      id: "fr-model-smyslov-botvinnik-1954",
      title: {
        hu: "Szmiszlov – Botvinnik (Moszkva VB, 1954, 1. játszma) • Winawer taktikai klasszikus",
        en: "Smyslov vs Botvinnik (Moscow World Championship, 1954, Game 1) • Winawer Classic",
      },
      white: "Vassily Smyslov",
      black: "Mikhail Botvinnik",
      event: "FIDE World Championship Match",
      year: 1954,
      result: "0-1",
      eco: "C15",
      orientation: "black",
      summary: {
        hu: "Az 1954-es világbajnoki döntő nyitójátszmája: Botvinnik a Winawer-változatban megsemmisíti Világos c-gyalogjait, a 12...Qd1+!! 13.Kxd1 Nxf2+ kombinációval megszerzi a kezdeményezést, majd tankönyvi bástyavégjátékban győz a megállíthatatlan b-szabadgyaloggal.",
        en: "Game 1 of the 1954 World Championship: Botvinnik wrecks White's structure in the Winawer, springs the stunning 12...Qd1+!! 13.Kxd1 Nxf2+ tactical combination, and converts an unstoppable outside passed b-pawn.",
      },
      keyMoveIndices: [5, 7, 23, 51, 91],
      moves: buildAnnotatedGame(smyslovBotvinnikSans, {
        5: {
          en: "3...Bb4! Botvinnik brings out the fighting Winawer in Game 1 of the World Championship!",
          hu: "3...Bb4! Botvinnik rögtön az 1. világbajnoki játszmában beveti a harcos Winawert!",
          badge: "key",
        },
        7: {
          en: "4...Bxc3+! Inflicting permanent doubled c-pawns right on move 4.",
          hu: "4...Bxc3+! Már a 4. lépésben véglegesen megkettőzi Világos c-gyalogjait.",
          badge: "key",
        },
        23: {
          en: "12...Qd1+!! WORLD CHAMPIONSHIP TACTIC! Deflecting White's king onto d1 so 13...Nxf2+ forks king and queen!",
          hu: "12...Qd1+!! VILÁGBAJNOKI VEZÉRÁLDOZAT! Eltereli a királyt d1-re, hogy 13...Nxf2+ villával visszanyerje a vezért, plusz gyalogot nyerjen!",
          badge: "brilliant",
          arrows: [{ orig: "d8", dest: "d1", brush: "red" }, { orig: "g4", dest: "f2", brush: "green" }],
        },
        51: {
          en: "26...Nxd4+! Harvesting White's weak central pawn with check — entering a winning endgame!",
          hu: "26...Nxd4+! Sakkban beszedi Világos gyenge centrális gyalogját — irány a nyerő végjáték!",
          badge: "key",
        },
        91: {
          en: "46...b3! Black's outside passed b-pawn marches home — textbook Winawer endgame conversion!",
          hu: "46...b3! A megállíthatatlan szabad b-gyalog eldönti a világbajnoki játszmát!",
          badge: "brilliant",
          arrows: [{ orig: "b3", dest: "b1", brush: "green" }],
        },
      }),
    },
  ];

  // 3 Characteristic French Endgames (Playable vs Stockfish!)
  const characteristicEndgames = [
    {
      id: "fr-end-winawer-pawns",
      title: {
        hu: "Francia végjáték 1: A Winawer gyenge c-gyalogok felmorzsolása",
        en: "French Endgame 1: Harvesting White's Winawer Doubled c-Pawns",
      },
      eloTier: "1400–1800",
      fen: "2r3k1/p4ppp/4p3/1p1pP3/2nP4/P1P5/2P2PP1/R4NK1 b - - 0 28",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "A Winawer álomvégjátéka: a c4 huszárod örökre megbénítja Világos kettős c-gyalogjait és egyszerre támadja az a3 pontot! Szedd be a vezérszárnyi gyalogokat és készíts szabadgyalogot!",
        en: "The Winawer dream endgame: your monstrous c4 knight paralyzes White's doubled c-pawns and targets a3! Harvest the queenside pawns and push your passed pawn home.",
      },
      keyRules: [
        { hu: "A c4 huszárod aranyat ér — tartsd a c4 mezőn vagy használd a3 beszedésére!", en: "Your c4 knight is a monster — attack a3 and tie White down!" },
        { hu: "Aktivizáld a bástyádat (...Rc6-a6) és a királyodat (...Kf8-e7)!", en: "Swing your rook to attack a3 (...Rc6-a6) and centralize your king!" },
      ],
      recommendedElo: 1250,
      highlights: [{ square: "c4", brush: "green" }, { square: "a3", brush: "red" }, { square: "c3", brush: "red" }],
    },
    {
      id: "fr-end-advance-d4",
      title: {
        hu: "Francia végjáték 2: A d4 bázis beszedése az Előretörésből",
        en: "French Endgame 2: Winning the d4 Base from the Advance French",
      },
      eloTier: "1000–1400",
      fen: "3r2k1/pp3ppp/2n1p3/3pP3/3P4/2P5/PP1B2PP/3R2K1 b - - 0 26",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Előretörés Francia végjáték: a ...f6! áttöréssel szétbonthatod az e5 éket, miközben a huszár (...Na5-c4) és bástya dominálja a c4/c-vonalat.",
        en: "Advance French endgame: combine the ...f6! break against White's e5 apex with the classic ...Na5-c4 knight maneuver!",
      },
      keyRules: [
        { hu: "Használd a ...Na5-c4 manővert a gyenge c4 mező elfoglalására!", en: "Maneuver ...Na5-c4 to occupy the weak c4 outpost!" },
        { hu: "Bontsd meg e5-öt ...f6!-tal, amikor a figuráid aktívak!", en: "Undermine e5 with ...f6! once your pieces are active!" },
      ],
      recommendedElo: 1150,
      arrows: [{ orig: "c6", dest: "a5", brush: "green" }, { orig: "f7", dest: "f6", brush: "blue" }],
    },
    {
      id: "fr-end-good-knight-vs-bad",
      title: {
        hu: "Francia végjáték 3: Huszár + gyalogtöbbség konverzió",
        en: "French Endgame 3: Queenside Majority & Active King Conversion",
      },
      eloTier: "1400–1800",
      fen: "8/3n1pkp/p3p1p1/1p1pP3/3P4/4B3/PP3PPP/5K2 b - - 0 34",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Király- és futó/gyalog végjáték Francia szerkezetből: Sötétnek 2-az-1 elleni vezérszárnyi gyalogtöbbsége és külső szabadgyalog-potenciálja van (...a5, ...b4), miközben a király gyorsan belép!",
        en: "Classic French structural endgame: Black has a decisive queenside outside majority (...a5, ...b4) while White's pawns are fixed on dark squares. Activate your king and create a passed pawn!",
      },
      keyRules: [
        { hu: "Aktivizáld a királyt és indítsd el a ...b4 / ...a5 külső szabadgyalogot!", en: "Activate your king and push your queenside pawns to create an outside passed pawn!" },
        { hu: "Figyelj a ...f6! törésre is, amivel a királyszárnyon is elvonhatod Világos királyát!", en: "Combine queenside pushing with ...f6! to stretch White's king across both wings!" },
      ],
      recommendedElo: 1200,
      arrows: [{ orig: "b5", dest: "b4", brush: "green" }, { orig: "f7", dest: "f6", brush: "blue" }],
    },
  ];

  return {
    slug: "french-defense",
    masterclassTier: "golden-12",
    overviewHu:
      "A Francia védelem (1.e4 e6) a dinamikus ellentámadás iskolája 600-tól 2000+ Élőig. Bár a c8-as futó az elején a gyaloglánc mögött marad, cserébe sziklaszilárd d5 centrumot, azonnali ...c5 és ...f6 gyalogáttöréseket, és világbajnoki színvonalú (Botvinnik, Korcsnoj, Uhlmann) nyerő ellenjátékot kapsz minden fehér válasz ellen.",
    keyIdeasHu: [
      "A 3.e5 Előretörés ellen MINDIG 3...c5!-tel támadd meg a d4 gyaloglánc-bázist, majd ...Nc6 és ...Qb6!",
      "A „rossz” c8 futót két lépésben megoldod: ...Bd7 és ...Bb5! lecseréli Világos legjobb d3 futóját.",
      "A Csereváltozat (3.exd5 exd5) ellen 4...c5!-tel (Korcsnoj) azonnal aktív, nyerésre játszható partit kapsz.",
      "A Winawerben (3.Nc3 Bb4) 5...Bxc3+ végleg megkettőzi Világos c-gyalogjait — a végjáték a tiéd!",
      "A második áttörésed a ...f6!, amely szétrobbantja Világos e5-ös ékét és megnyitja az f-vonalat.",
    ],
    commonTrapsHu: [
      "Milner-Barry csel: 6.Bd3 cxd4 7.cxd4 után SOHA ne üsd le 7...Nxd4??-et, mert 8.Nxd4 Qxd4?? 9.Bb5+! elveszi a vezéred — előbb 7...Bd7!",
      "Görög Ajándék (Bxh7+!): ne sáncolj védtelenül a Bd3 + Nf3 + e5 felállásba — tartsd készen ...Nf8-at vagy ...f5!-öt!",
      "Amatőr 2.Bc4?! ellen 2...d5! azonnal tempóval elveszi a centrumot és kiszabadítja a c8 futódat.",
    ],
    pawnStructureHu:
      "Három fő struktúra: Előretörés lánc (...c5 bázistámadás + ...Bd7-b5), Steinitz/Klasszikus (...c5 és ...f6 kettős törés), és Winawer kettős c-gyalogok (...Qa4, ...c4 blokád, nyerő végjáték).",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };
}
