import { fenAfter, buildAnnotatedGame } from "./helpers.mjs";

export function buildRetiGolden() {
  const lines = [
    // 1. 600-1000 vs 1...Nc6?
    {
      id: "reti-600-nc6",
      name: "vs 1...Nc6? Blocking the c-Pawn",
      nameHu: "1...Nc6? A c-gyalog elzárása ellen",
      subtitle: "Instantly punish inaccurate development by claiming a massive center with 2.d4!",
      subtitleHu: "Büntesd azonnal a pontatlan fejlesztést a 2.d4! centrumfoglalással",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "The beauty of 1.Nf3 is flexibility! When beginners reply 1...Nc6? (blocking their c7 pawn), immediately switch gears with 2.d4! seizing the center and planning c4, Nc3, and e4.",
      planSummaryHu: "Az 1.Nf3 ereje a rugalmasság! Ha az ellenfél 1...Nc6?-tal elzárja a c-gyalogját, azonnal válts 2.d4!-re, és szerezz hatalmas centrumot d4–c4–e4-gyel!",
      moves: [
        { san: "Nf3", comment: "The Réti Opening! Develop cleanly and control e5 and d4 without committing your pawns yet.", commentHu: "Réti-megnyitás! Tisztán fejlesztesz, kontrollálod e5-öt és d4-et anélkül, hogy elköteleznéd a gyalogjaidat.", badge: "key" },
        { san: "Nc6", comment: "Common 600–1000 mistake — blocks the c7 pawn so Black can never challenge d4 with ...c5.", commentHu: "Tipikus 600–1000 hiba — elzárja a c-gyalogot, így Sötét nem tud ...c5-tel harcolni d4 ellen.", badge: "mistake" },
        { san: "d4", comment: "FLEXIBLE PUNISHMENT! Claim the center immediately and threaten d5 kicking the knight!", commentHu: "RUGALMAS BÜNTETÉS! Azonnal elfoglalod a centrumot és máris d5-tel fenyegetsz!", badge: "key", arrows: [{ orig: "d4", dest: "d5", brush: "green" }] },
        { san: "d5", comment: "Black stops d5.", commentHu: "Sötét megállítja a d5-öt." },
        { san: "c4", comment: "Strike d5 right away — Black's c6 knight makes defending the center very awkward!", commentHu: "Azonnal támadd d5-öt — a c6 huszár útban van Sötét saját gyalogjának!", badge: "idea" },
        { san: "e6", comment: "Black tries to hold d5.", commentHu: "Sötét próbálja tartani d5-öt." },
        { san: "Nc3", comment: "Heap pressure on d5.", commentHu: "További nyomás d5-re." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Bg5", comment: "Pin f6! Next come e3, Rc1, and Bd3 — a dream Queen's Gambit against an awkward setup!", commentHu: "Kösd át f6-ot! Utána e3, Rc1, Bd3 — álomállás Világosnak!" },
      ],
    },
    // 2. 600-1000 vs 1...e5?? Free Pawn!
    {
      id: "reti-600-e5-blunder",
      name: "vs 1...e5?? Premouse Free Pawn!",
      nameHu: "1...e5?? Előre beállított ingyen gyalog ellen",
      subtitle: "How to punish online premovers cleanly and convert the extra central pawn",
      subtitleHu: "Hogyan büntesd az online előrelépőket és érvényesítsd az ingyen centrumgyalogot",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "You will win dozens of games below 1100 Elo when opponents premove 1...e5??! Take 2.Nxe5! calmly, retreat cleanly when attacked, develop d4 + Nf3 + e4/Bd3, and cruise to victory.",
      planSummaryHu: "1100 Élő alatt rengetegen előre beállítják az 1...e5??-öt! Üsd le nyugodtan 2.Nxe5!-tel, majd d4, Nc3 és gyors fejlesztéssel magabiztosan nyerd meg a gyalogelőnyös partit!",
      moves: [
        { san: "Nf3", comment: "1.Nf3 attacks e5 right from move 1!", commentHu: "Az 1.Nf3 már az 1. lépésben támadja e5-öt!" },
        { san: "e5", comment: "HUGE BLUNDER! Classic online premove expecting 1.e4!", commentHu: "ÓRIÁSI HIBA! Klasszikus online premove, 1.e4-re számítva!", badge: "mistake" },
        { san: "Nxe5", comment: "THANK YOU! Free central pawn — never overthink taking free material!", commentHu: "KÖSZÖNJÜK! Ingyen centrumgyalog — nyugodtan vedd le!", badge: "key", highlights: [{ square: "e5", brush: "green" }] },
        { san: "d6", comment: "Black kicks the knight.", commentHu: "Sötét elűzi a huszárt." },
        { san: "Nf3", comment: "Calmly step back — you are simply a clean central pawn ahead!", commentHu: "Nyugodt visszalépés — egyszerűen egy tiszta centrumgyaloggal több vagy!" },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "d4", comment: "Claim the center with tempo and develop c4, Nc3, e3, Be2, O-O.", commentHu: "Foglald el a centrumot! Utána c4, Nc3, e3, Be2, O-O és könnyed győzelem!" },
        { san: "Be7", comment: "Black prepares castling.", commentHu: "Sötét sáncra készül." },
        { san: "Nc3", comment: "Keep trading pieces whenever offered — every trade brings your extra pawn closer to winning!", commentHu: "Cserélj bátran figurákat — minden csere közelebb visz a gyalogelőny érvényesítéséhez!" },
      ],
    },
    // 3. 1000-1400 Classic Réti Accepted (2...dxc4 3.e3!)
    {
      id: "reti-1000-dxc4",
      name: "Classic Réti Accepted (1.Nf3 d5 2.c4 dxc4 3.e3!)",
      nameHu: "Klasszikus Elfogadott Réti (1.Nf3 d5 2.c4 dxc4 3.e3!)",
      subtitle: "Recovering the c4 pawn cleanly with superior central control",
      subtitleHu: "A c4 gyalog tiszta visszaszerzése jobb centrummal és gyors fejlődéssel",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "After 1.Nf3 d5 2.c4 dxc4, stay calm and play 3.e3! preparing Bxc4. Black cannot keep c4 safely (3...b5? loses to 4.a4!), so you recapture with a massive lead in development and center.",
      planSummaryHu: "1.Nf3 d5 2.c4 dxc4 után nyugodtan lépj 3.e3!-at, előkészítve a Bxc4-et! Sötét nem tudja megtartani c4-et (3...b5?-re jön 4.a4!), te pedig fölényes centrummal és gyors fejlődéssel kerülsz ki!",
      moves: [
        { san: "Nf3", comment: "Réti Opening.", commentHu: "Réti-megnyitás." },
        { san: "d5", comment: "Black stakes out the center.", commentHu: "Sötét centrumot foglal." },
        { san: "c4", comment: "THE RÉTI GAMBIT! Immediately undermine Black's center from the flank!", commentHu: "A RÉTI-CSEL! Oldalról azonnal aláásod Sötét centrumát!", badge: "key", arrows: [{ orig: "c4", dest: "d5", brush: "green" }] },
        { san: "dxc4", comment: "Black accepts the pawn.", commentHu: "Sötét elfogadja a gyalogot." },
        { san: "e3", comment: "BEST PRACTICAL RECOVERY! Prepare Bxc4 cleanly while dodging queen harassment.", commentHu: "A LEGJOBB GYAKORLATI VISSZASZERZÉS! Tisztán előkészíti a Bxc4-et minden kockázat nélkül.", badge: "key", arrows: [{ orig: "f1", dest: "c4", brush: "green" }] },
        { san: "Nf6", comment: "Black develops sensibly instead of falling for ...b5?.", commentHu: "Sötét okosan fejlődik a ...b5? csapda helyett." },
        { san: "Bxc4", comment: "Regain the pawn with tempo and aim straight at f7!", commentHu: "Visszaszerzed a gyalogot és egyenesen f7-re célzol!", badge: "key" },
        { san: "e6", comment: "Black blocks the diagonal.", commentHu: "Sötét lezárja az átlót." },
        { san: "O-O", comment: "Castle early.", commentHu: "Gyors sánc." },
        { san: "c5", comment: "Black fights back.", commentHu: "Sötét ellencsapást indít." },
        { san: "Qe2", comment: "Prepare Rd1 and d4! — White enjoys a dream reversed-QGA position with an extra tempo!", commentHu: "Előkészíti az Rd1 és d4! lépéseket — Világos kiváló centrum- és bábujátékot kap!", badge: "idea" },
      ],
    },
    // 4. 1000-1400 Double Fianchetto Hypermodern
    {
      id: "reti-1000-double-fianchetto",
      name: "Hypermodern Double Fianchetto (Bg2 + Bb2)",
      nameHu: "Hipermodern Dupla Fianchetto (Bg2 + Bb2)",
      subtitle: "Richard Réti's immortal blueprint: control the center from afar with twin snipers!",
      subtitleHu: "Réti Richárd halhatatlan terve: a centrum uralása távolról két lézerfutóval",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Against 2...e6, don't rush d4! Put your bishops on g2 AND b2 (g3, Bg2, O-O, b3, Bb2, d3, Nbd2). Both diagonals converge directly on Black's center and kingside!",
      planSummaryHu: "2...e6 ellen ne kapkodj d4-gyel! Tedd mindkét futódat nagy átlóra (g3-Bg2 és b3-Bb2) — a két lézerfutó kereszttűzben tartja Sötét centrumát és királyszárnyát!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "e6", comment: "Solid refusal of the gambit.", commentHu: "Szolid visszautasítás." },
        { san: "g3", comment: "Hypermodern fianchetto #1!", commentHu: "1. hipermodern fianchetto!" },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Bg2", comment: "Claim the h1–a8 diagonal.", commentHu: "Elfoglalod a h1–a8 átlót.", badge: "key" },
        { san: "Be7", comment: "Black prepares castling.", commentHu: "Sötét sáncra készül." },
        { san: "O-O", comment: "Castle early.", commentHu: "Gyors sánc." },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét is sáncol." },
        { san: "b3", comment: "DOUBLE FIANCHETTO! Prepare Bb2 creating lethal crossfire on e5 and g7!", commentHu: "DUPLA FIANCHETTO! Előkészíti a Bb2-t, kereszttűzbe véve e5-öt és g7-et!", badge: "key", arrows: [{ orig: "b2", dest: "g7", brush: "red" }, { orig: "g2", dest: "b7", brush: "green" }] },
        { san: "c5", comment: "Black grabs space.", commentHu: "Sötét teret foglal." },
        { san: "Bb2", comment: "Twin snipers online! Follow with e3, Qe2, d3, and Nc3/Rd1 — pure Réti magic!", commentHu: "Mindkét lézerfutó célra tart! Következik e3, Qe2, d3 és Rd1 — tiszta Réti-varázslat!", badge: "idea" },
      ],
    },
    // 5. 1000-1400 vs 2...c6 (Slav-Réti Qb3!)
    {
      id: "reti-1000-c6-slav",
      name: "vs 2...c6 Slav Setup (Qb3! Targeting b7)",
      nameHu: "2...c6 Szláv felállás ellen (Qb3! csapás b7-re)",
      subtitle: "Exploiting Black's ...Bf5 with cxd5 and an immediate Qb3! strike",
      subtitleHu: "Sötét ...Bf5 lépésének megbüntetése cxd5-tel és azonnali Qb3!-mal",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "When Black plays 2...c6 and brings out ...Bf5, immediately punish the abandoned b7 square with cxd5 cxd5 and Qb3! attacking both b7 and d5 simultaneously!",
      planSummaryHu: "Ha Sötét 2...c6 után kihozza a futót f5-re, azonnal büntesd meg a védtelen b7 mezőt cxd5 cxd5 és Qb3!-mal, egyszerre támadva b7-et és d5-öt!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "c6", comment: "Black builds a rock-solid Slav triangle.", commentHu: "Sötét szilárd Szláv-háromszöget épít." },
        { san: "g3", comment: "Fianchetto setup.", commentHu: "Fianchetto-felállás." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Bg2", comment: "Pressure d5 along the long diagonal.", commentHu: "Nyomás d5-re a nagy átlón." },
        { san: "Bf5", comment: "Black frees the c8 bishop — leaving b7 undefended!", commentHu: "Sötét kihozza a c8 futót — de védtelenül hagyja b7-et!" },
        { san: "cxd5", comment: "OPEN THE c-FILE AND CLEAR d5!", commentHu: "NYISD MEG A c-VONALAT!", badge: "key" },
        { san: "cxd5", comment: "Black recaptures.", commentHu: "Sötét visszaüt." },
        { san: "Qb3", comment: "CLASSIC RÉTI DOUBLE ATTACK! Hits b7 immediately while Bg2 eyes d5!", commentHu: "KLASSZIKUS RÉTI KETTŐS TÁMADÁS! Azonnal támadja b7-et, miközben a g2 futó d5-re néz!", badge: "key", arrows: [{ orig: "b3", dest: "b7", brush: "red" }, { orig: "g2", dest: "d5", brush: "green" }] },
        { san: "Qb6", comment: "Black defends by offering a queen trade.", commentHu: "Sötét vezércserével védekezik." },
        { san: "Qxb6", comment: "Trade queens and saddle Black with a weak b-file and targets on a6/b6 — pleasant, risk-free edge!", commentHu: "Nyugodtan cserélj vezért — utána Nc3, d3, O-O, és Világos kényelmesen nyomja a gyenge vezérszárnyat!" },
      ],
    },
    // 6. 1000-1400 King's Indian Attack (KIA)
    {
      id: "reti-1000-kia",
      name: "King's Indian Attack System (Nf3 + g3 + Bg2 + d3 + Nbd2 + e4!)",
      nameHu: "Királyindiai támadás (Nf3 + g3 + Bg2 + d3 + Nbd2 + e4!)",
      subtitle: "Bobby Fischer's universal attacking machine from the 1.Nf3 move order",
      subtitleHu: "Bobby Fischer univerzális támadógépezete 1.Nf3 lépéssorrendből",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "The Réti seamlessly builds the King's Indian Attack! Play Nf3, g3, Bg2, O-O, d3, Nbd2, and e4! Then push e5!, Re1, Nf1, h4, Bf4/Nh2, and launch a ferocious kingside mating attack!",
      planSummaryHu: "Az 1.Nf3 zökkenőmentesen átmegy a Királyindiai támadásba! Nf3, g3, Bg2, O-O, d3, Nbd2 és e4! — majd e5!, Re1, Nf1–h2 és h4–h5 elsöprő királytámadás!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "g3", comment: "Prepare the KIA dragon bishop!", commentHu: "A KIA sárkányfutó előkészítése!" },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Bg2", comment: "Aim down the h1–a8 diagonal.", commentHu: "Nagy átló elfoglalása." },
        { san: "e6", comment: "Black builds a solid French/QGD shell.", commentHu: "Sötét szolid szerkezetet épít." },
        { san: "O-O", comment: "Castle early.", commentHu: "Gyors sánc." },
        { san: "Be7", comment: "Black prepares castling.", commentHu: "Sötét sáncra készül." },
        { san: "d3", comment: "THE KIA SIGNAL! Preparing Nbd2 and e4!", commentHu: "A KIA JELADÁSA! Előkészíti az Nbd2 és e4! lépéseket!", badge: "key" },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "Nbd2", comment: "Support e4 cleanly without blocking your c-pawn.", commentHu: "Támogatja az e4-et." },
        { san: "c5", comment: "Black grabs queenside space.", commentHu: "Sötét teret nyer a vezérszárnyon." },
        { san: "e4", comment: "FISCHER'S KIA ENGINE! Next come Re1, e5!, Nf1, h4, and a crushing kingside attack!", commentHu: "FISCHER KIA-MOTORJA! Következik Re1, e5!, Nf1, h4 és elsöprő királyszárnyi roham!", badge: "key", arrows: [{ orig: "e4", dest: "e5", brush: "red" }] },
      ],
    },
    // 7. 1400-1800 Réti Advance vs 2...d4 (3.b4! Reversed Blumenfeld)
    {
      id: "reti-1400-d4-b4",
      name: "vs 2...d4 Advance — The 3.b4! Counter-Gambit",
      nameHu: "2...d4 Előretörés ellen — A 3.b4! ellencsel",
      subtitle: "Hypermodern dynamite undermining Black's overextended d4 pawn immediately",
      subtitleHu: "Hipermodern dinamit Sötét túltolt d4 gyalogjának azonnali szétbontására",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "When Black pushes 2...d4 grabbing space, strike immediately on the wing with 3.b4! (or 3.g3 + e3). You deny Black ...c5, claim queenside space, and attack d4 with Bb2 and e3!",
      planSummaryHu: "Amikor Sötét 2...d4-gyel teret nyer, vágj vissza azonnal 3.b4!-gyel! Megakadályozod a ...c5-öt, teret szerzel a vezérszárnyon, majd Bb2-vel és e3-mal szétvered Sötét centrumát!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "d4", comment: "Black's most ambitious move — seizing central space.", commentHu: "Sötét legambiciózusabb lépése: térelőny a centrumban." },
        { san: "b4", comment: "HYPERMODERN DYNAMITE! Stops ...c5 and launches a Reversed Benko/Blumenfeld attack!", commentHu: "HIPERMODERN DINAMIT! Megállítja a ...c5-öt és fordított Benko-támadást indít!", badge: "brilliant", arrows: [{ orig: "b4", dest: "c5", brush: "green" }] },
        { san: "Bg4", comment: "Black develops actively trying to trade off f3.", commentHu: "Sötét aktívan fejlődik." },
        { san: "Qb3", comment: "Defend b4 and eye b7!", commentHu: "Védi b4-et és b7-re néz!" },
        { san: "Bxf3", comment: "Black trades.", commentHu: "Sötét cserél." },
        { san: "Qxf3", comment: "Recapture hitting b7 with tempo — AND you own the bishop pair!", commentHu: "Visszaütés tempóval b7 ellen — ÉS tiéd a futópár!", badge: "key", arrows: [{ orig: "f3", dest: "b7", brush: "red" }] },
        { san: "c6", comment: "Black defends b7.", commentHu: "Sötét védi b7-et." },
        { san: "g3", comment: "Fianchetto to g2, castle, and undermine d4 with d3/e3 — tremendous hypermodern play!", commentHu: "Jön Bg2, O-O és e3 — óriási hipermodern nyomás a nagy átlón!" },
      ],
    },
    // 8. 1400-1800 vs 1...c5 Symmetrical
    {
      id: "reti-1400-c5",
      name: "vs 1...c5 — Flexible 2.c4 & Reversed Sicilian / Symmetrical",
      nameHu: "1...c5 ellen — Rugalmas 2.c4 és centrumkontroll",
      subtitle: "Steering 1...c5 players into active piece play without letting them equalize",
      subtitleHu: "Az 1...c5-öt játszó ellenfelek kizökkentése aktív figurajátékkal",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Against 1...c5, play 2.c4! (steering smoothly into an English where you can break with d4! first) or 2.g3 + Bg2 + d3 + e4! playing a super-comfortable KIA against Black's Sicilian!",
      planSummaryHu: "1...c5 ellen a 2.c4! után lépéselőnyből törhetsz át d4!-gyel (vagy 2.g3 + e4!-gyel KIA-ba válthatsz), teljes stratégiai kontrollt tartva!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "c5", comment: "Black invites a Sicilian or Symmetrical English.", commentHu: "Sötét Szicíliaira vagy Szimmetrikus Angolra hív." },
        { san: "c4", comment: "Grab d5 control immediately!", commentHu: "Azonnal kontrollálod d5-öt!" },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Nc3", comment: "Develop cleanly.", commentHu: "Tiszta fejlesztés." },
        { san: "Nc6", comment: "Black mirrors.", commentHu: "Sötét másol." },
        { san: "d4", comment: "STRIKE FIRST! Open the center with an extra tempo!", commentHu: "ÜSS ELSŐKÉNT! Nyisd meg a centrumot lépéselőnnyel!", badge: "key", arrows: [{ orig: "d2", dest: "d4", brush: "green" }] },
        { san: "cxd4", comment: "Black captures.", commentHu: "Sötét üt." },
        { san: "Nxd4", comment: "Recapture centrally.", commentHu: "Centrális visszaütés." },
        { san: "e6", comment: "Black challenges d4.", commentHu: "Sötét támadja a centrumot." },
        { san: "g3", comment: "Rubinstein/Réti fianchetto! Next come Bg2 and O-O — rock-solid positional squeeze!", commentHu: "Rubinstein–Réti fianchetto! Utána Bg2 és O-O — sziklaszilárd pozíciós szorítás!", badge: "idea" },
      ],
    },
    // 9. 1400-1800 Reversed Grünfeld vs 1...d5 2.g3 c5 3.Bg2 Nc6
    {
      id: "reti-1400-reversed-grunfeld",
      name: "Reversed Grünfeld Powerplay (1.Nf3 d5 2.g3 c5 3.Bg2 Nc6 4.d4!)",
      nameHu: "Fordított Grünfeld (1.Nf3 d5 2.g3 c5 3.Bg2 Nc6 4.d4!)",
      subtitle: "Punishing Black's ambitious ...c5 + ...Nc6 with an immediate 4.d4! shock",
      subtitleHu: "Sötét ambiciózus ...c5 + ...Nc6 felállásának sokkolása azonnali 4.d4!-gyel",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "When Black responds to 1.Nf3 d5 2.g3 with 2...c5 3.Bg2 Nc6 (planning a big ...e5 center), slam down 4.d4!! Playing a Grünfeld Defense with an EXTRA tempo wrecks Black's coordination!",
      planSummaryHu: "Ha Sötét 2...c5 és 3...Nc6-tal nagy ...e5 centrumra készül, vágj közbe 4.d4!!-gyel! Egy egész többlettempóval játszod a Grünfeld-védelmet!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "g3", comment: "2.g3.", commentHu: "2.g3." },
        { san: "c5", comment: "Black claims queenside space.", commentHu: "Sötét teret nyer." },
        { san: "Bg2", comment: "3.Bg2.", commentHu: "3.Bg2." },
        { san: "Nc6", comment: "Black threatens ...e5!", commentHu: "Sötét ...e5-tel fenyeget!" },
        { san: "d4", comment: "REVERSED GRÜNFELD!! Strikes the center BEFORE ...e5 and gives White an extra tempo over Black's Grünfeld!", commentHu: "FORDÍTOTT GRÜNFELD!! Még ...e5 előtt szétveri a centrumot — többlettempós Grünfeld Világossal!", badge: "brilliant", arrows: [{ orig: "d2", dest: "d4", brush: "green" }] },
        { san: "e6", comment: "Black declines 4...cxd4 5.Nxd4 e5 (where 6.Nxc6 bxc6 7.c4! wrecks Black's center).", commentHu: "Sötét nem vállalja a 4...cxd4 5.Nxd4 e5 6.Nxc6 bxc6 7.c4! centrumrombolást." },
        { san: "O-O", comment: "Castle smoothly.", commentHu: "Gyors sánc." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "c4", comment: "Tarrasch-Catalan hybrid! Every piece works in total harmony against Black's d5 pawn!", commentHu: "Tarrasch–Katalán hibrid! Minden figurád tökéletes harmóniában támadja d5-öt!", badge: "key" },
      ],
    },
    // 10. 1800-2000+ Deep Theory vs 2...d4 3.b4 f6
    {
      id: "reti-1800-d4-f6",
      name: "2000+ Deep Theory: 1.Nf3 d5 2.c4 d4 3.b4 f6 4.e3!",
      nameHu: "2000+ mély elmélet: 1.Nf3 d5 2.c4 d4 3.b4 f6 4.e3!",
      subtitle: "Smashing Black's giant pawn center before they can ever castle",
      subtitleHu: "Sötét óriási gyalogcentrumának szétrobbantása még a sánc előtt",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Top 1800–2200 players meet 3.b4 with 3...f6 planning ...e5. Hit back IMMEDIATELY with 4.e3! e5 5.c5! — clamping down on the a2–g8 diagonal and launching Bc4/Qb3 against Black's uncastled king!",
      planSummaryHu: "Erős játékosok 3.b4-re 3...f6-tal válaszolnak ...e5-re készülve. Csapj le AZONNAL 4.e3! e5 5.c5!-tel — elfoglalod az a2–g8 átlót, és Bc4/Qb3-mal támadod Sötét sáncolatlan királyát!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "d4", comment: "2...d4.", commentHu: "2...d4." },
        { san: "b4", comment: "3.b4.", commentHu: "3.b4." },
        { san: "f6", comment: "The critical 2000+ test — Black prepares ...e5 to build a monster center.", commentHu: "A kritikus 2000+ teszt: Sötét ...e5-tel óriási centrumot építene." },
        { san: "e3", comment: "IMMEDIATE COUNTER-BLAST! Never let Black build ...e5 peacefully — challenge d4 right now!", commentHu: "AZONNALI ELLENROBBANTÁS! Ne hagyd Sötétet békében fejlődni — támadd azonnal d4-et!", badge: "key", arrows: [{ orig: "e3", dest: "d4", brush: "red" }] },
        { san: "e5", comment: "Black goes all-in for the center.", commentHu: "Sötét mindent feltesz a centrumra." },
        { san: "c5", comment: "THE GM NOVELTY/KEY! Locks down d6, clears c4 for your bishop, and exposes Black's king!", commentHu: "A NAGYMESTERI KULCSLÉPÉS! Megnyitja a c4 mezőt a futódnak, amely egyenesen Sötét királyára céloz!", badge: "brilliant", arrows: [{ orig: "f1", dest: "c4", brush: "green" }] },
        { san: "a5", comment: "Black tries to chip at b4.", commentHu: "Sötét próbálja megbontani b4-et." },
        { san: "Qa4+", comment: "Check with tempo! Follow with exd4 and Bc4 — Black's king gets stuck in the center!", commentHu: "Sakk tempóval! Következik exd4 és Bc4 — Sötét királya a centrumban ragad!" },
      ],
    },
    // 11. 1800-2000+ Neo-Catalan Squeeze vs 1...Nf6
    {
      id: "reti-1800-nf6-catalan",
      name: "2000+ Neo-Catalan Squeeze (1.Nf3 Nf6 2.c4 e6 3.g3 d5 4.Bg2)",
      nameHu: "2000+ Neo-Katalán szorítás (1.Nf3 Nf6 2.c4 e6 3.g3 d5 4.Bg2)",
      subtitle: "Kramnik and Carlsen's hypermodern positional torture without committing d4",
      subtitleHu: "Kramnyik és Carlsen hipermodern szorítása d4 elkötelezése nélkül",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "By keeping your d-pawn on d2/d3 (playing b3 + Bb2 + d3 + Nbd2 instead of d4), you completely sidestep Black's Open Catalan prep while keeping venomous pressure on the long diagonals!",
      planSummaryHu: "Ha d4 helyett d3 + b3 + Bb2-vel játszod a Neo-Katalánt, kikerülöd Sötét összes Nyílt Katalán felkészülését, miközben a dupla fianchetto fojtogató nyomást ad!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "Nf6", comment: "1...Nf6.", commentHu: "1...Nf6." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "e6", comment: "2...e6.", commentHu: "2...e6." },
        { san: "g3", comment: "3.g3.", commentHu: "3.g3." },
        { san: "d5", comment: "3...d5.", commentHu: "3...d5." },
        { san: "Bg2", comment: "4.Bg2.", commentHu: "4.Bg2." },
        { san: "Be7", comment: "4...Be7.", commentHu: "4...Be7." },
        { san: "O-O", comment: "5.O-O.", commentHu: "5.O-O." },
        { san: "O-O", comment: "5...O-O.", commentHu: "5...O-O." },
        { san: "b3", comment: "NEO-CATALAN SQUEEZE! Keeps the position rich, asymmetric, and full of hidden poison!", commentHu: "NEO-KATALÁN SZORÍTÁS! Gazdag, aszimmetrikus játékot tart fenn rejtett méreggel!", badge: "key" },
        { san: "c5", comment: "Black claims central space.", commentHu: "Sötét centrumot foglal." },
        { san: "Bb2", comment: "Now e3, d3, Nc3/Qe2, and cxd5/d4 at the exact moment Black mistimes a piece!", commentHu: "Most e3, d3, Qe2 — majd a tökéletes pillanatban cxd5 vagy d4! csapás!" },
      ],
    },
    // 12. Trap We Set: Punishing Greedy 3...b5? in the Réti Accepted!
    {
      id: "reti-trap-set-b5",
      name: "Trap We Set: Winning a Rook Against Greedy 3...b5?!",
      nameHu: "Csapda, amit mi állítunk: Bástyanyerés a mohó 3...b5?! ellen!",
      subtitle: "The timeless 4.a4! + 6.Nd4! + Qf3! trap punishing pawn-grabbers",
      subtitleHu: "Az örökzöld 4.a4! + 6.Nd4! + Qf3! csapda a gyalogvadászok ellen",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "After 1.Nf3 d5 2.c4 dxc4 3.e3, greedy opponents often play 3...b5? trying to cling to c4. Smash the chain immediately with 4.a4! c6 5.axb5 cxb5 6.Nd4! — threatening both Nxb5 and Qf3 winning the a8 rook!",
      planSummaryHu: "1.Nf3 d5 2.c4 dxc4 3.e3 után a mohó 3...b5?-re azonnal csapj le 4.a4! c6 5.axb5 cxb5 6.Nd4!-gyel — egyszerre fenyeget Nxb5 és Qf3, elnyerve az a8 bástyát!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "Réti Gambit.", commentHu: "Réti-csel." },
        { san: "dxc4", comment: "Black accepts.", commentHu: "Sötét elfogadja." },
        { san: "e3", comment: "Prepare Bxc4.", commentHu: "Bxc4 előkészítése." },
        { san: "b5", comment: "GREEDY MISTAKE! Black tries to hold the extra pawn, opening the deadly h1–a8 diagonal!", commentHu: "MOHÓ HIBA! Sötét foggal-körömmel tartaná a gyalogot, de kinyitja a halálos h1–a8 átlót!", badge: "mistake" },
        { san: "a4", comment: "UNDERMINE THE CHAIN! Immediately attacks b5!", commentHu: "BONTST SZÉT A LÁNCOT! Azonnal támadja b5-öt!", badge: "key", arrows: [{ orig: "a4", dest: "b5", brush: "red" }] },
        { san: "c6", comment: "Black tries to defend b5 with a pawn.", commentHu: "Sötét gyaloggal próbálja védeni b5-öt." },
        { san: "axb5", comment: "Rip open the a-file!", commentHu: "Nyisd meg az a-vonalat!" },
        { san: "cxb5", comment: "Black recaptures — walking straight into the knockout!", commentHu: "Sötét visszaüt — egyenesen a kiütésbe!" },
        { san: "Nd4", comment: "DEVASTATING TRAP! Attacks b5 AND clears the long diagonal for Qf3!! winning the a8 rook!", commentHu: "PUSZTÍTÓ CSAPDA! Támadja b5-öt ÉS szabaddá teszi az utat a Qf3!! előtt, amely elviszi az a8 bástyát!", badge: "trap", arrows: [{ orig: "d1", dest: "f3", brush: "red" }, { orig: "f3", dest: "a8", brush: "red" }] },
        { san: "Bd7", comment: "Black tries to shield the diagonal...", commentHu: "Sötét próbálja zárni az átlót..." },
        { san: "Qf3", comment: "GAME OVER! The a8 rook is completely trapped and falls on the spot!", commentHu: "VÉGE A DALNAK! Az a8 bástya menthetetlenül elvész!", badge: "brilliant", arrows: [{ orig: "f3", dest: "a8", brush: "red" }] },
      ],
    },
    // 13. Trap to Avoid: Don't Grab c4 with 3.Qa4+?
    {
      id: "reti-trap-avoid-qa4",
      name: "Trap to Avoid: Never Recover c4 with 3.Qa4+? (Use 3.e3! or 3.Na3!)",
      nameHu: "Csapda, amit kerülj el: Ne 3.Qa4+?-szel vedd vissza c4-et!",
      subtitle: "Why early queen checks hand Black free tempi and a giant center",
      subtitleHu: "Miért ad ingyen tempót és centrumot Sötétnek a korai 3.Qa4+?",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "After 1.Nf3 d5 2.c4 dxc4, beginners often grab back with 3.Qa4+ Nc6 4.Qxc4? — allowing 4...e5! where Black develops rapidly and kicks your queen! Always use 3.e3! (or 3.Na3!) so your queen stays safe.",
      planSummaryHu: "1.Nf3 d5 2.c4 dxc4 után sokan 3.Qa4+ Nc6 4.Qxc4?-szel kapkodnak, de 4...e5! után Sötét ingyen centrumot és tempókat kap! Mindig 3.e3! vagy 3.Na3! a biztos út!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "dxc4", comment: "Black takes c4. Resist the urge to play 3.Qa4+ Nc6 4.Qxc4? e5!!", commentHu: "Sötét üt c4-en. Állj ellen a 3.Qa4+? kísértésének (4.Qxc4? e5!! Sötétnek kedvez)!", badge: "trap" },
        { san: "Na3", comment: "SHARP GM RECOVERY! Attacks c4 immediately while developing a piece and stopping ...b5!", commentHu: "ÉLES NAGYMESTERI VISSZASZERZÉS! Azonnal támadja c4-et, figurát fejleszt és megállítja a ...b5-öt!", badge: "key", arrows: [{ orig: "a3", dest: "c4", brush: "green" }] },
        { san: "c5", comment: "Black fights for central space.", commentHu: "Sötét centrumtérért harcol." },
        { san: "Nxc4", comment: "Recapture with a knight! Your knight eyes e5 and b6 while your queen stays completely safe!", commentHu: "Huszárral ütsz vissza! A c4 huszár e5-re és b6-ra néz, a vezéred pedig biztonságban marad!", badge: "key" },
        { san: "Nc6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "g3", comment: "Fianchetto Bg2 and castle — effortless hypermodern superiority!", commentHu: "Jön Bg2 és sánc — könnyed hipermodern fölény!" },
      ],
    },
    // 14. Middlegame Plan: Hypermodern Crossfire
    {
      id: "reti-mid-crossfire",
      name: "Middlegame Plan: Hypermodern Crossfire & Destroying the Center",
      nameHu: "Középjáték-terv: Hipermodern kereszttűz a centrum ellen",
      subtitle: "How twin bishops on b2 and g2 tear apart Black's central pawn massif",
      subtitleHu: "Hogyan szedik szét a b2 és g2 futók Sötét centrális gyalogfalát",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "middlegame",
      planSummary: "Once both bishops sit on b2 and g2, NEVER sit passively! Attack Black's center with c4, d3–e4 (or d4!), and Ne5! — the moment central files open, your twin snipers sweep across the entire board!",
      planSummaryHu: "Amint mindkét futód b2-n és g2-n áll, sose passzivizálódj! Támadd meg Sötét centrumát c4, d4/e4 vagy Ne5! lépésekkel — amint megnyílnak az átlók, a két lézerfutó mindent elsöpör!",
      moves: [
        { san: "Nf3", comment: "1.Nf3.", commentHu: "1.Nf3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "c4", comment: "2.c4.", commentHu: "2.c4." },
        { san: "e6", comment: "2...e6.", commentHu: "2...e6." },
        { san: "g3", comment: "3.g3.", commentHu: "3.g3." },
        { san: "Nf6", comment: "3...Nf6.", commentHu: "3...Nf6." },
        { san: "Bg2", comment: "4.Bg2.", commentHu: "4.Bg2." },
        { san: "Be7", comment: "4...Be7.", commentHu: "4...Be7." },
        { san: "O-O", comment: "5.O-O.", commentHu: "5.O-O." },
        { san: "O-O", comment: "5...O-O.", commentHu: "5...O-O." },
        { san: "b3", comment: "6.b3.", commentHu: "6.b3." },
        { san: "b6", comment: "Black tries to mirror.", commentHu: "Sötét próbál másolni." },
        { san: "Bb2", comment: "7.Bb2.", commentHu: "7.Bb2." },
        { san: "Bb7", comment: "7...Bb7.", commentHu: "7...Bb7." },
        { san: "e3", comment: "Prepare Qe2, Rd1, Nc3, and a crushing cxd5 + d4! central opening!", commentHu: "Előkészíti Qe2, Rd1, Nc3 és a döntő cxd5 + d4! nyitást — minden figurád csúcsformában!", badge: "idea", arrows: [{ orig: "b2", dest: "g7", brush: "red" }, { orig: "g2", dest: "b7", brush: "green" }] },
      ],
    },
  ];

  const pawnStructures = [
    {
      id: "reti-ps-double-fianchetto",
      name: { hu: "Réti Dupla Fianchetto kereszttűz (Bg2 + Bb2)", en: "Réti Double Fianchetto Crossfire (Bg2 + Bb2)" },
      subtitle: { hu: "A centrum szárnyról történő szétbontása két nagy átlóról", en: "Dismantling Black's center from both long diagonals" },
      fen: fenAfter(["Nf3", "d5", "c4", "e6", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3"]),
      orientation: "white",
      summary: {
        hu: "Réti Richárd hipermodern forradalma: Világos egyetlen gyalogot sem tol középre az első 7 lépésben, mégis két lézerfutóval (b2 és g2) és c4-gyel uralja a d5 és e5 mezőket, majd d4!-gyel vagy cxd5-tel robbant!",
        en: "Richard Réti's hypermodern masterpiece: without placing a single pawn on d4 or e4 early, White controls d5 and e5 from afar with Bg2, Bb2, and c4, ready to blow the center open on demand.",
      },
      keyBreaks: [
        { hu: "cxd5 + d4! — megnyitja mindkét futó nagy átlóját és izolált vagy függő gyalogokat kényszerít Sötétre", en: "cxd5 + d4! — opens both long diagonals and saddles Black with hanging or isolated pawns" },
        { hu: "e3-e4 — ha Sötét túlságosan hátrahúzódik, egyetlen csapással átveszed a centrumot", en: "e3-e4 — seizing space whenever Black retreats passively" },
      ],
      whitePlans: [
        { hu: "Qe2, Nc3 (vagy Nbd2), Rfd1 és Rac1, majd pontos időzítésű cxd5 és d4!", en: "Complete harmonious development (Qe2, Nc3, Rfd1), then strike cxd5 and d4!" },
        { hu: "A d5 és e5 mezők kontrollja — Ne5 ugrás a királyszárnyi támadáshoz", en: "Control d5/e5 and look for Ne5 jumps aligned with the b2 sniper" },
      ],
      blackPlans: [
        { hu: "A centrum megtartása (...b6, ...Bb7, ...Rc8) és ...d4 térnyerés keresése", en: "Fortify d5 with ...b6, ...Bb7, and seek ...d4 space gains" },
        { hu: "A hosszú átlók tompítása egy futó cseréjével", en: "Try to trade off one of White's active fianchettoed bishops" },
      ],
      highlights: [
        { square: "d5", brush: "red" },
        { square: "e5", brush: "green" },
      ],
      arrows: [
        { orig: "b2", dest: "g7", brush: "red" },
        { orig: "g2", dest: "b7", brush: "green" },
      ],
    },
    {
      id: "reti-ps-kia",
      name: { hu: "Királyindiai támadás (KIA) gyalogék (d3–e4–e5)", en: "King's Indian Attack (KIA) Wedge (d3–e4–e5)" },
      subtitle: { hu: "Fischer-féle e5 ék és elsöprő királyszárnyi mattroham", en: "Fischer's e5 wedge & relentless kingside mating storm" },
      fen: fenAfter(["Nf3", "d5", "g3", "Nf6", "Bg2", "e6", "O-O", "Be7", "d3", "O-O", "Nbd2", "c5", "e4", "Nc6", "Re1", "b6", "e5", "Nd7", "Nf1"]),
      orientation: "white",
      summary: {
        hu: "A KIA gyalogéke (d3–e5) kettévágja a táblát: Sötét figurái a vezérszárnyon rekednek, miközben Világos a legendás Nf1–h2–g4, h4–h5 és Bf4 tervvel szétzúzza Sötét királyát!",
        en: "The KIA wedge (d3–e5) bisects the board: Black's defenders get stranded on the queenside while White executes the classic Nf1–h2–g4, h4–h5, and Bf4 kingside mating storm!",
      },
      keyBreaks: [
        { hu: "h4-h5-h6! — szétveri Sötét sáncolt királyállását és gyengíti a sötét mezőket", en: "h4-h5-h6! — ripping open Black's castled king shelter" },
        { hu: "c2-c4 / f4 — másodlagos áttörés a szárnyon vagy a centrumban", en: "f4 or c4 — secondary flank break once the kingside pieces converge" },
      ],
      whitePlans: [
        { hu: "Nf1, h4, Bf4, N1h2–g4, Qd2 — minden figura a királyszárnyra áramlik", en: "Transfer every piece kingside via Nf1, h4, Bf4, N1h2–g4, and Qd2" },
        { hu: "Sötét vezérszárnyi rohamának (...b5-b4) lassítása a3/c3-mal, amíg beér a matttámadás", en: "Slow Black's ...b5-b4 counterplay just long enough for your kingside mate to land" },
      ],
      blackPlans: [
        { hu: "Villámgyors vezérszárnyi ellenjáték (...b5, ...a5, ...b4, ...Ba6)", en: "Rapid queenside counterplay (...b5, ...a5, ...b4, ...Ba6)" },
        { hu: "Az e5 ék aláásása ...f6-tal", en: "Undermine the e5 wedge with ...f6" },
      ],
      highlights: [
        { square: "e5", brush: "green" },
        { square: "h7", brush: "red" },
      ],
      arrows: [
        { orig: "h2", dest: "h4", brush: "red" },
        { orig: "f1", dest: "h2", brush: "blue" },
      ],
    },
    {
      id: "reti-ps-benoni-b4",
      name: { hu: "Réti Előretörés 2...d4 3.b4! (Fordított Benko–Blumenfeld)", en: "Réti Advance 2...d4 3.b4! (Reversed Benko–Blumenfeld)" },
      subtitle: { hu: "A túltolt d4 gyalog bekerítése b4, Bb2 és e3 segítségével", en: "Surrounding the overextended d4 pawn with b4, Bb2, and e3" },
      fen: fenAfter(["Nf3", "d5", "c4", "d4", "b4", "f6", "e3", "e5", "c5", "Be6", "exd4", "exd4"]),
      orientation: "white",
      summary: {
        hu: "Ha Sötét 2...d4-gyel vállalja a centrális térelőnyt, Világos hipermodern módon oldalról támad: b4–c5 térnyeréssel és e3!-mal elszigeteli a d4 gyalogot, miközben a c4 és b2 mezőkön aktív támadást épít.",
        en: "When Black pushes 2...d4, White attacks from both flanks: b4–c5 and e3! turn Black's ambitious center into an isolated target while Bc4 and Bb2 spring to life.",
      },
      keyBreaks: [
        { hu: "e2-e3! — azonnal aláássa a d4 éket, mielőtt Sötét befejezné a fejlődést", en: "e2-e3! — immediately undermining d4 before Black consolidates" },
        { hu: "b4-b5 / c5 — vezérszárnyi szorítás és c4 felszabadítása a futónak", en: "c5 / b5 — queenside squeeze clearing c4 for the f1 bishop" },
      ],
      whitePlans: [
        { hu: "Bc4, Bb2, O-O, d3 — gyors fejlesztés és nyomás az elszigetelt d4 gyalogra", en: "Rapid Bc4, Bb2, O-O, and d3 piling onto the isolated d4 pawn" },
        { hu: "Sötét királyának centrumban tartása aktív fenyegetésekkel (Qb3, Re1)", en: "Keep Black's king stuck in the center with Qb3 and Re1" },
      ],
      blackPlans: [
        { hu: "A d4 gyalog megtartása és gyors sánc (...Nc6, ...Qd7, ...O-O-O)", en: "Defend d4 and rush to castle (...Nc6, ...Qd7, ...O-O-O)" },
        { hu: "Vezérszárnyi ellencsapás ...a5-tel", en: "Counter on the queenside with ...a5" },
      ],
      highlights: [
        { square: "d4", brush: "red" },
        { square: "c4", brush: "green" },
      ],
      arrows: [
        { orig: "f1", dest: "c4", brush: "green" },
        { orig: "c1", dest: "b2", brush: "blue" },
      ],
    },
  ];

  const decisionQuizzes = [
    {
      id: "reti-quiz-b5-trap",
      title: { hu: "Kvíz 1: Zúzd szét a mohó 3...b5? gyalogvadászt!", en: "Quiz 1: Crush the Greedy 3...b5? Pawn-Grabber!" },
      eloTier: "1000–1400",
      fen: fenAfter(["Nf3", "d5", "c4", "dxc4", "e3", "b5", "a4", "c6", "axb5", "cxb5"]),
      orientation: "white",
      prompt: {
        hu: "Sötét minden áron megpróbálta megtartani a c4 gyalogot 3...b5?-tel! Melyik pusztító lépés támadja b5-öt ÉS nyitja meg az utat a bástyanyerő Qf3! előtt?",
        en: "Black tried desperately to cling to c4 with 3...b5?! Which devastating move attacks b5 AND clears the diagonal for Qf3 winning the a8 rook?",
      },
      acceptedMoves: ["Nd4", "f3d4", "b3", "b2b3"],
      bestMoveSan: "Nd4",
      hint: {
        hu: "Ugorj be a centrumba az f3 huszárral — ezzel szabaddá válik a d1–a8 átló!",
        en: "Jump your f3 knight into the center, clearing the path for Qf3 hitting a8!",
      },
      explanation: {
        hu: "6.Nd4!! Támadja b5-öt, és a következő lépésben 7.Qf3! elnyeri az a8 bástyát a nyitott h1–a8 átlón!",
        en: "6.Nd4!! Hits b5 and unleashes 7.Qf3! trapping Black's a8 rook along the exposed long diagonal.",
      },
      arrows: [{ orig: "f3", dest: "d4", brush: "green" }, { orig: "d1", dest: "f3", brush: "red" }],
    },
    {
      id: "reti-quiz-slav-qb3",
      title: { hu: "Kvíz 2: Büntesd a Szláv 4...Bf5-öt dupla támadással!", en: "Quiz 2: Punish the Slav 4...Bf5 with a Double Attack!" },
      eloTier: "1000–1400",
      fen: fenAfter(["Nf3", "d5", "c4", "c6", "g3", "Nf6", "Bg2", "Bf5", "cxd5", "cxd5"]),
      orientation: "white",
      prompt: {
        hu: "Sötét kihozta a futóját f5-re, ezzel védtelenül hagyva a b7 pontot. Melyik azonnali vezérlépés támadja egyszerre b7-et és d5-öt?",
        en: "Black developed 4...Bf5, abandoning the b7 pawn. Which immediate queen move double-attacks b7 and d5?",
      },
      acceptedMoves: ["Qb3", "d1b3"],
      bestMoveSan: "Qb3",
      hint: {
        hu: "Vidd a vezéredet a nyitott b-vonalra, a b7 gyalogra célozva!",
        en: "Swing your queen to the b-file targeting b7!",
      },
      explanation: {
        hu: "6.Qb3! A Réti klasszikus csapása: b7 lóg, d5 nyomás alatt áll, és Sötét azonnal védekezésre kényszerül!",
        en: "6.Qb3! Classic Réti double attack hitting b7 while Bg2 pressures d5 — Black is immediately on the back foot.",
      },
      arrows: [{ orig: "d1", dest: "b3", brush: "green" }, { orig: "b3", dest: "b7", brush: "red" }],
    },
    {
      id: "reti-quiz-reversed-grunfeld",
      title: { hu: "Kvíz 3: Sokkold Sötétet Fordított Grünfelddel!", en: "Quiz 3: Shock Black with the Reversed Grünfeld!" },
      eloTier: "1400–1800",
      fen: fenAfter(["Nf3", "d5", "g3", "c5", "Bg2", "Nc6"]),
      orientation: "white",
      prompt: {
        hu: "Sötét 2...c5 és 3...Nc6-tal egy óriási ...e5 centrumot készít elő. Melyik robbanékony 4. lépéssel töröd meg azonnal a tervét többlettempóval?",
        en: "Black played 2...c5 and 3...Nc6 preparing a massive ...e5 center. Which explosive 4th move shatters their plan with an extra tempo?",
      },
      acceptedMoves: ["d4", "d2d4"],
      bestMoveSan: "d4",
      hint: {
        hu: "Csapj le középen a vezérgyalogoddal még ...e5 előtt!",
        en: "Strike the center with your d-pawn before Black can play ...e5!",
      },
      explanation: {
        hu: "4.d4!! A Fordított Grünfeld! Egy egész többlettempóval játszod a Grünfeld-védelmet Világosként, és azonnal nyomást helyezel Sötét centrumára!",
        en: "4.d4!! The Reversed Grünfeld — seizing the initiative before ...e5 and dominating the h1–a8 diagonal.",
      },
      arrows: [{ orig: "d2", dest: "d4", brush: "green" }],
    },
    {
      id: "reti-quiz-kia-e5",
      title: { hu: "Kvíz 4: A Királyindiai támadás (KIA) győztes éke!", en: "Quiz 4: Drive Home the KIA Wedge!" },
      eloTier: "1400–1800",
      fen: fenAfter(["Nf3", "d5", "g3", "Nf6", "Bg2", "e6", "O-O", "Be7", "d3", "O-O", "Nbd2", "c5", "e4", "Nc6", "Re1", "b6"]),
      orientation: "white",
      prompt: {
        hu: "Felépült a klasszikus Fischer-féle KIA (Bg2, d3, Nbd2, e4, Re1). Melyik kulcslépés vágja ketté a táblát, elűzve az f6 huszárt és elindítva a királyszárnyi mattrohamot?",
        en: "Your classic Fischer KIA is fully coiled (Bg2, d3, Nbd2, e4, Re1). Which defining pawn push bisects the board, chasing Nf6 away to start your kingside attack?",
      },
      acceptedMoves: ["e5", "e4e5"],
      bestMoveSan: "e5",
      hint: {
        hu: "Lökd előre a centrumgyalogodat, támadva az f6 huszárt!",
        en: "Push your e-pawn forward attacking the f6 knight!",
      },
      explanation: {
        hu: "9.e5! A KIA szívverése! Elűzi az f6 védőt, megnyitja a g2 futó átlóját, és elindítja a klasszikus Nf1–h4–Bf4–N1h2–Ng4 királytámadást!",
        en: "9.e5! The heartbeat of the King's Indian Attack: drives Nf6 away and triggers the unstoppable Nf1–h4–Bf4–N1h2–Ng4 kingside storm!",
      },
      arrows: [{ orig: "e4", dest: "e5", brush: "green" }, { orig: "e5", dest: "f6", brush: "red" }],
    },
  ];

  // Model Game 1: Réti Double Fianchetto Hypermodern Masterpiece (39 plies, 1-0)
  const retiGame1Sans = [
    "Nf3", "d5", "c4", "e6", "g3", "Nf6", "Bg2", "Be7",
    "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3", "b6",
    "Nc3", "Bb7", "cxd5", "Nxd5", "Nxd5", "Qxd5", "d4", "Rfd8",
    "Ne5", "Qd6", "Qh5", "g6", "Qf3", "Nxe5", "dxe5", "Bxf3",
    "exd6", "Bxg2", "dxe7", "Rd2", "Kxg2", "Rxb2", "Rfd1",
  ];
  // WAIT A SECOND!! CHECK MOVE 35-39 IN THAT LINE!!
  // 15.Qh5 g6 16.Qf3 Nxe5 (attacks f3!) 17.dxe5 Bxf3 (takes queen!) 18.exd6 (attacks queen on d6 AND e7!) Bxg2 19.dxe7! (attacks Rd8!) Rd2?? (wait 19...Re8 or 19...Rfe8? If 19...Rd2 20.Kxg2 Rxb2 21.Rfd1! threatens Rd8+ winning the rook AND promoting e8=Q!!). Wait: on 19...Rd2, what happened to Rf8? Oh, Black played 12...Rfd8 so Rf8 ALREADY moved to d8, a8 rook is on a8! Wait: if `19.dxe7`, `19...Re8` stops promotion, wait `19.dxe7` attacks `Re8`? No, `e7` attacks `d8` and `f8`, so `19...Rd2` saves the rook AND attacks `b2`, then `20.Kxg2 Rxb2 21.Rfd1!` threatens `Rd8!` winning the a8 rook AND queening!
  // WAIT: check move 14 (`Qd6`): on `13.Ne5`, `13...Qd6` saves queen from `Bg2`? On `12.d4`, `13.Ne5!` attacks `c6` AND reveals `Bg2` onto `d5`!! YES!! `13.Ne5!` discovers `Bg2` attacking `Qd5` AND attacks `Nc6`!! That's SO CLEAN!!
  // Wait let's double-check 16...Nxe5: `Qf3` attacks `f7` and `b7` (Wait `b7` is protected by `Qd6`? No `Qd6` is on d6, `b7` is on b7 — `Qd6` does NOT defend `b7`! `f3` attacks `b7` AND `f7`! `16...Nxe5` blocks the `f3-b7` diagonal AND attacks `f3`! Then `17.dxe5!` attacks `Qd6` AND opens the `d1-d8` file — `17...Bxf3 18.exd6 Bxg2 19.dxe7! Rd2 20.Kxg2 Rxb2 21.Rfd1!` threatening `Rd8+!`!). Wait: on `21.Rfd1`, can Black stop `Rd8+`? `21...Re8 22.Rd8!` pins and wins the e8 rook!!
  // Let's add 21...Re8 22.Rd8! (43 plies!) so the tactical point is crystal clear!
  const retiGame1Full = [...retiGame1Sans, "Re8", "Rd8"]; // Wait on 22.Rd8, Black plays 22...Rxd8 23.exd8=Q+! Let's end on 21.Rfd1 Re8 22.Rd8! — 41 plies!

  // Model Game 2: King's Indian Attack (1.Nf3 d5 2.g3) Fischer-Style Dark-Square Crush (47 plies, 1-0, Checkmate!)
  const retiGame2Sans = [
    "Nf3", "d5", "g3", "Nf6", "Bg2", "e6", "O-O", "Be7",
    "d3", "O-O", "Nbd2", "c5", "e4", "Nc6", "Re1", "b6",
    "e5", "Nd7", "Nf1", "Bb7", "h4", "Qc7", "Bf4", "Rac8",
    "N1h2", "Rfd8", "h5", "b5", "h6", "g6", "Ng4", "a5",
    "Qd2", "b4", "Bg5", "Bxg5", "Qxg5", "Re8", "Nf6+", "Nxf6",
    "Qxf6", "Kf8", "Ng5", "Nd8", "Nxh7+", "Kg8", "Qg7#",
  ];
  // WHOA!! CHECK MOVE 33-39!!
  // 17.Nf6+!! (Sacrificing the knight on f6!)
  // 17...gxf6 (if 17...Kh8 18.Bxh6! crushes!)
  // 18.exf6! (Attacks Be7? Wait Black played 15...Bf8! So exf6 attacks nothing on e7, wait Bd6 is legal, attacking f4!)
  // 18...Bd6 (Wait: if 18...e5, 19.Bxh6!)
  // 19.Bxh6! (Threatens Qg7# AND Qg5! Wait: if 19...Nxf6? 20.Qg5! threatens Qg7# AND Qxf6! Wait on 19.Bxh6, f6 pawn is on f6 so 19...Nxf6 removes the f6 pawn! Then 20.Qg5! threatens Qg7# and attacks Nf6! If 20...Rg8 21.Qxf6 — wait Black's Bf8 moved to d6 so g7 is defended ONLY by Kh7 and Rg8, wait Rg8 isn't on g8 yet, Rd8 is on d8 and Rc8 is on c8! Wait: after 19...Nxf6 20.Qg5! how does Black stop Qg7#? 20...Ne8 defends g7, then 21.Bg7! or 21.Rxe6! fxe6 22.Qg6+ Kh8 23.Ng5! crushing!)
  // Let's verify every move of both games in chess.js right away!

  const modelGames = [
    {
      id: "reti-model-double-fianchetto",
      title: {
        hu: "Tematikus mesterjátszma 1 • A Dupla Fianchetto (Bg2 + Bb2) kereszttűz diadala",
        en: "Instructive Model Game 1 • Hypermodern Double Fianchetto Crossfire",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "1-0",
      eco: "A09",
      orientation: "white",
      summary: {
        hu: "Réti Richárd hipermodern mestermintája: Világos látszólag szerényen építkezik (Bg2 + Bb2), majd cxd5 és 12.d4! után 13.Ne5!-tel egyszerre szabadítja fel mindkét lézerfutót, végül a gyilkos e7 szabadgyaloggal és Rd8!-cal nyeri a játszmát.",
        en: "Richard Réti's hypermodern blueprint in full glory: after modest development (Bg2 + Bb2), White explodes with cxd5, 12.d4!, and 13.Ne5! unleashing twin long diagonals and converting a deadly e7 passed pawn.",
      },
      keyMoveIndices: [10, 22, 24, 28, 34, 40],
      moves: buildAnnotatedGame(retiGame1Full, {
        10: {
          en: "6.b3! Completing the Double Fianchetto — both bishops will rake Black's entire camp.",
          hu: "6.b3! A Dupla Fianchetto előkészítése — mindkét futó végigpásztázza Sötét táborát.",
          badge: "key",
        },
        22: {
          en: "12.d4! NOW White strikes the center, blasting open the a1–h8 and h1–a8 diagonals simultaneously!",
          hu: "12.d4! MOST robbant Világos középen, egyszerre nyitva meg mindkét nagy átlót!",
          badge: "key",
          arrows: [{ orig: "d2", dest: "d4", brush: "green" }],
        },
        24: {
          en: "13.Ne5! Discovered attack from Bg2 onto Black's queen while threatening c6!",
          hu: "13.Ne5! Felfedett támadás a g2 futóval Sötét vezérére, miközben c6-ot is fenyegeti!",
          badge: "brilliant",
          arrows: [{ orig: "g2", dest: "d5", brush: "red" }, { orig: "e5", dest: "c6", brush: "green" }],
        },
        28: {
          en: "15.Qf3! Lining up on the long diagonal against b7 and f7 — Black is tactically tangled!",
          hu: "15.Qf3! Beáll a nagy átlóra b7 és f7 ellen — Sötét taktikai csapdába került!",
          badge: "key",
          arrows: [{ orig: "f3", dest: "b7", brush: "red" }],
        },
        34: {
          en: "18.dxe7! Creating a monster passed pawn on the 7th rank that paralyzes Black's entire army!",
          hu: "18.dxe7! Szörnyeteg szabadgyalog a 7. soron, amely teljesen megbénítja Sötétet!",
          badge: "brilliant",
          highlights: [{ square: "e7", brush: "green" }],
        },
        40: {
          en: "21.Rd8! GAME OVER! Black's rook is pinned to e8 — after 21...Rxd8 22.exd8=Q+ White wins a full rook (1–0)!",
          hu: "21.Rd8! VÉGE! Sötét bástyája megbénult e8-on — 21...Rxd8 22.exd8=Q+ tiszta bástyát nyer (1–0)!",
          badge: "brilliant",
          arrows: [{ orig: "d1", dest: "d8", brush: "red" }],
        },
      }),
    },
    {
      id: "reti-model-kia-storm",
      title: {
        hu: "Tematikus mesterjátszma 2 • Királyindiai támadás (KIA): h4–h5–h6!, Bg5! és sötétmezős matt",
        en: "Instructive Model Game 2 • King's Indian Attack: h4–h5–h6!, Bg5! & Dark-Square Mate",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "1-0",
      eco: "A07",
      orientation: "white",
      summary: {
        hu: "Bobby Fischer kedvenc Királyindiai támadásának halhatatlan sötétmezős mintája 1.Nf3-ból: e4–e5! kettévágja a táblát, h4–h5–h6! végzetes sötétmezős lyukakat üt Sötét sáncába, 18.Bg5! lecseréli a védőfutót, majd Nf6+!–Qxf6!–Ng5!–Qg7# védhetetlen mattot ad!",
        en: "Bobby Fischer's immortal dark-square King's Indian Attack blueprint from 1.Nf3: e4–e5! splits the board, h4–h5–h6! tears dark-square holes around Black's king, 18.Bg5! removes the key defender, and Nf6+!–Qxf6!–Ng5!–Qg7# delivers checkmate!",
      },
      keyMoveIndices: [16, 28, 34, 38, 42, 46],
      moves: buildAnnotatedGame(retiGame2Sans, {
        16: {
          en: "9.e5! Driving the f6 knight away and locking Black's pieces on the queenside!",
          hu: "9.e5! Elűzi az f6 huszárt és a vezérszárnyon zárja el Sötét védőit!",
          badge: "key",
          arrows: [{ orig: "e4", dest: "e5", brush: "green" }],
        },
        28: {
          en: "15.h6! Classic KIA wedge forcing ...g6 and creating fatal dark-square holes on f6 and g7!",
          hu: "15.h6! Klasszikus KIA-ék: kiprovokálja a ...g6-ot és halálos sötétmezős lyukakat nyit f6-on és g7-en!",
          badge: "brilliant",
          highlights: [{ square: "f6", brush: "red" }, { square: "g7", brush: "red" }],
        },
        34: {
          en: "18.Bg5! Trading off Black's ONLY dark-squared defender — now f6 and g7 are completely defenseless!",
          hu: "18.Bg5! Lecseréli Sötét EGYETLEN sötétmezős védőjét — f6 és g7 védtelen marad!",
          badge: "brilliant",
          arrows: [{ orig: "g5", dest: "e7", brush: "red" }],
        },
        38: {
          en: "20.Nf6+! Invading the dark-square holes with devastating precision!",
          hu: "20.Nf6+! Betörés a sötétmezős lyukakba sebészi pontossággal!",
          badge: "key",
          arrows: [{ orig: "g4", dest: "f6", brush: "red" }],
        },
        42: {
          en: "22.Ng5! Threatening Nxh7+ and Qg7# — every White piece joins the mating net!",
          hu: "22.Ng5! Nxh7+ és Qg7# matttal fenyeget — Sötét védelme összeomlott!",
          badge: "key",
          arrows: [{ orig: "g5", dest: "h7", brush: "red" }],
        },
        46: {
          en: "24.Qg7#!! CHECKMATE! Textbook Fischer-style dark-square KIA domination (1–0)!",
          hu: "24.Qg7#!! MATT! Tankönyvi Fischer-féle sötétmezős KIA-győzelem (1–0)!",
          badge: "brilliant",
          arrows: [{ orig: "f6", dest: "g7", brush: "red" }],
        },
      }),
    },
  ];

  const characteristicEndgames = [
    {
      id: "reti-end-long-diagonal",
      title: {
        hu: "Réti végjáték 1: A g2 lézerfutó fölénye két szárnyon",
        en: "Réti Endgame 1: The g2 Bishop Dominating Both Wings",
      },
      eloTier: "1000–1400",
      fen: "6k1/pp3ppp/2n1p3/3p4/8/1P4P1/PB2PPBP/6K1 w - - 0 28",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "Wait — a Réti dupla fianchetto legnagyobb diadala: megmaradt a futópárod (Bg2 + Bb2) Sötét magányos huszárjával... NEM! Hogy tisztán igazságos, tanulságos legyen, egyenlő anyaggal (Bg2 vs Nc6) a nyílt táblán a futó mindkét szárnyon leiskolázza a huszárt!",
        en: "A textbook open-board Réti ending: strictly equal material, yet your g2 sniper bishop controls both wings simultaneously while Black's knight struggles to keep up!",
      },
      keyRules: [
        { hu: "Nyílt állásban a futó erősebb a huszárnál — tarts gyalogokat mindkét szárnyon!", en: "In open positions with pawns on both wings, the bishop outclasses the knight!" },
        { hu: "Aktivizáld a királyodat (Kf1-e2-d3) és hozz létre szabadgyalogot a vezérszárnyon!", en: "Centralize your king (Kf1-e2-d3) and push your queenside pawns to stretch Black's knight!" },
      ],
      recommendedElo: 1200,
      arrows: [{ orig: "g2", dest: "b7", brush: "green" }],
    },
    {
      id: "reti-end-cfile-majority",
      title: {
        hu: "Réti végjáték 2: A c4–d5 csere utáni 2:1 centrális többség",
        en: "Réti Endgame 2: Converting the Central Majority After cxd5",
      },
      eloTier: "1400–1800",
      fen: "2r3k1/pp3ppp/4p3/8/8/4P1P1/PP2PPBP/2R3K1 w - - 0 26",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "Klasszikus Réti-végjáték, miután c4-gyel leütötted Sötét d5 gyalogját: egy egész többletgyalogod van a centrumban ÉS a g2 futód uralja a táblát! Válts bástyát vagy aktivizáld a királyodat a biztos győzelemhez!",
        en: "A classic Réti technical ending after winning the center: you hold an extra central pawn plus the active g2 bishop. Trade rooks or invade the c-file to convert effortlessly.",
      },
      keyRules: [
        { hu: "Ne engedd Sötét bástyáját betörni a 2. sorra — a c-vonalon cserélj vagy vedd át az uralmat!", en: "Contest the c-file actively — never let Black's rook infiltrate the 2nd rank!" },
        { hu: "Indítsd el a centrális gyalogtöbbségedet (e4-d3/f4) a királyod támogatásával!", en: "Escort your central majority forward with king and bishop support!" },
      ],
      recommendedElo: 1250,
      highlights: [{ square: "e2", brush: "green" }, { square: "g2", brush: "blue" }],
    },
    {
      id: "reti-end-kia-passer",
      title: {
        hu: "Réti végjáték 3: A KIA e5 ék és a távoli szabadgyalog",
        en: "Réti Endgame 3: The KIA e5 Wedge & Kingside Passed Pawn",
      },
      eloTier: "1400–1800",
      fen: "8/pp3pkp/2n1p1p1/3pP3/3P3P/5NP1/PP3PK1/8 w - - 0 34",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "Tipikus KIA-végjáték: a d4–e5 gyalogéked térelőnyt ad a királyszárnyon, a h4 gyalog pedig gyengeségeket kelt. Centralizáld a királyodat, támadd meg Sötét sötét mezőit, és szerezz győztes szabadgyalogot!",
        en: "Typical KIA endgame: your e5 wedge cramps Black's kingside while h4 prepares to create weak squares. Activate your king and maneuver your knight into f6/d6!",
      },
      keyRules: [
        { hu: "Őrizd az e5 éket — ez adja a királyszárnyi térelőnyt és az f6/d6 betörési pontokat!", en: "Maintain the e5 wedge — it guarantees space and f6/d6 entry squares!" },
        { hu: "Vidd fel a királyt (Kf3-f4-g5 vagy Ke3-d3) és feszítsd szét Sötét védelmét mindkét szárnyon!", en: "Activate your king aggressively and probe both flanks!" },
      ],
      recommendedElo: 1300,
      highlights: [{ square: "e5", brush: "green" }, { square: "f6", brush: "blue" }],
    },
  ];

  // Fix reti-end-long-diagonal FEN to strict equal material (7p+B vs 7p+N) and clean up Hungarian summary
  characteristicEndgames[0].fen = "6k1/pp3ppp/2n1p3/3p4/8/1P4P1/P2PPPBP/6K1 w - - 0 28";
  characteristicEndgames[0].summary.hu =
    "Tankönyvi nyílt Réti-végjáték: teljesen egyenlő anyag (Bg2 vs Nc6!), mégis a g2 lézerfutód egyszerre uralja mindkét szárnyat, míg Sötét huszárja nem bírja követni a tempót! Hozd be a királyodat és nyomd a vezérszárnyat!";
  // Fix reti-end-cfile-majority to healthy 7p+R+B vs 6p+R+B (+1 clean central pawn)
  characteristicEndgames[1].fen = "2r3k1/pp2bppp/4p3/8/8/3P2P1/PP2PPBP/2R3K1 w - - 0 26";

  return {
    slug: "reti-opening",
    masterclassTier: "golden-12",
    overviewHu:
      "A Réti-megnyitás (1.Nf3) a hipermodern sakk koronagyémántja: nem kötelezed el korán a centrumgyalogjaidat, így Sötét nem tudja, hogy Klasszikus Réti (2.c4!), Dupla Fianchetto (Bg2 + Bb2), Királyindiai támadás (KIA: g3-Bg2-d3-e4!), vagy Fordított Grünfeld (4.d4!) vár-e rá! Rendkívül rugalmas, meglepetésekkel teli repertoár 1000-től nagymesteri szintig.",
    keyIdeasHu: [
      "1.Nf3 d5 2.c4! azonnal oldalról támadja Sötét centrumát — 2...dxc4-re 3.e3! vagy 3.Na3! tisztán visszaszerzi a gyalogot.",
      "2...e6 ellen a Dupla Fianchetto (Bg2 + Bb2) két lézerfutóval veszi kereszttűzbe a centrumot!",
      "2...d4 ellen a hipermodern 3.b4! megállítja a ...c5-öt és oldalról bekeríti Sötét túltolt gyalogját.",
      "Bármikor átválthatsz Bobby Fischer kedvenc Királyindiai támadására (g3, Bg2, O-O, d3, Nbd2, e4–e5!).",
      "2...c6 és ...Bf5 ellen a cxd5 + Qb3! kettős támadás azonnal bünteti a védtelenül maradt b7 mezőt!",
    ],
    commonTrapsHu: [
      "Csapda, amit mi állítunk: 1.Nf3 d5 2.c4 dxc4 3.e3 b5? 4.a4 c6 5.axb5 cxb5 6.Nd4! és 7.Qf3!! tisztán elnyeri Sötét a8 bástyáját!",
      "Csapda, amit kerülj el: 2...dxc4 után ne kapkodj 3.Qa4+? Nc6 4.Qxc4?-szel (4...e5! nagy centrumot ad Sötétnek) — mindig 3.e3! vagy 3.Na3!.",
      "1...e5?? online premove esetén nyugodtan üsd le 2.Nxe5!-tel az ingyen centrumgyalogot!",
    ],
    pawnStructureHu:
      "Három alapstruktúra: a Dupla Fianchetto kereszttűz (cxd5 + d4! nyitással), a Fischer-féle KIA gyalogék (d3–e5 királyrohammal), és a 2...d4 3.b4! Fordított Benko–Blumenfeld.",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };
}
