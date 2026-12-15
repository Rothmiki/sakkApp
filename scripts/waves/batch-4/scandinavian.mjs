import { fenAfter, buildAnnotatedGame } from "./helpers.mjs";

export function buildScandinavianGolden() {
  const lines = [
    // 1. 600-1000 vs 2.e5?!
    {
      id: "scandi-600-e5",
      name: "vs 2.e5?! Premature Advance",
      nameHu: "2.e5?! Elhamarkodott előretolás ellen",
      subtitle: "Get a dream Caro-Kann / French with your c8 bishop completely FREE!",
      subtitleHu: "Álom Caro-Kann / Francia állás szabad c8 futóval már a 2. lépésben",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "Below 1000 Elo, opponents often avoid 2.exd5 by pushing 2.e5?!. Immediately develop 2...Bf5! (or 2...c5!) BEFORE playing ...e6 — you get a dream French Defense without the bad bishop!",
      planSummaryHu: "1000 Élő alatt sokan kerülik a cserét és 2.e5?!-öt lépnek. Hozd ki azonnal a futódat 2...Bf5!-tel (vagy törj 2...c5!-tel!) még ...e6 előtt — álomállást kapsz!",
      moves: [
        { san: "e4", comment: "White opens with the king's pawn.", commentHu: "Világos a királygyaloggal nyit." },
        { san: "d5", comment: "THE SCANDINAVIAN DEFENSE! Challenge e4 on move 1 and bypass Italian, Ruy Lopez, and Vienna theory!", commentHu: "A SKANDINÁV VÉDELEM! Már az 1. lépésben támadod e4-et, kikerülve minden Olasz, Spanyol és Bécsi elméletet!", badge: "key", arrows: [{ orig: "d5", dest: "e4", brush: "green" }] },
        { san: "e5", comment: "Common 600–1000 reply! White tries to gain space without trading.", commentHu: "Gyakori 600–1000 válasz: Világos csere nélkül próbál teret nyerni." },
        { san: "Bf5", comment: "GOLDEN RULE! Bring your light-squared bishop OUTSIDE the pawn chain BEFORE playing ...e6!", commentHu: "ARANYSZABÁLY! Hozd ki a világosmezős futódat a gyaloglánc ELÉ, még ...e6 előtt!", badge: "key", arrows: [{ orig: "c8", dest: "f5", brush: "green" }] },
        { san: "d4", comment: "White supports e5.", commentHu: "Világos megtámasztja e5-öt." },
        { san: "e6", comment: "Cement d5 and open the f8 bishop — your structure is rock-solid!", commentHu: "Bebetonozod d5-öt és megnyitod az f8 futót — sziklaszilárd szerkezet!" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "c5", comment: "STRIKE THE BASE! Attack d4 immediately — an upgraded Advance Caro-Kann gained in ONE tempo!", commentHu: "TÁMADD A BÁZIST! Egyetlen lépésben megcsinálod a ...c5 áttörést (Caro-Kann egy egész tempóval gyorsabban)!", badge: "key", arrows: [{ orig: "c5", dest: "d4", brush: "red" }] },
        { san: "c3", comment: "White holds d4.", commentHu: "Világos tartja d4-et." },
        { san: "Nc6", comment: "Pile onto d4 — next come ...Qb6, ...Nge7–f5, and complete domination!", commentHu: "További nyomás d4-re — következik ...Qb6 és ...Nge7–f5 teljes kontrollal!" },
      ],
    },
    // 2. 600-1000 vs 2.Nc3?!
    {
      id: "scandi-600-nc3",
      name: "vs 2.Nc3?! Amateur Knight Defense",
      nameHu: "2.Nc3?! Amatőr huszárvédelem ellen",
      subtitle: "Push 2...d4! kicking the knight with tempo and seizing the entire center!",
      subtitleHu: "A 2...d4! tempónyeréssel elűzi a huszárt és elfoglalja a teljes centrumot",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "When beginners defend e4 with 2.Nc3?!, don't trade — push right past with 2...d4! kicking the c3 knight to an awkward square, then grab huge central space with 3...e5!",
      planSummaryHu: "Ha az ellenfél 2.Nc3?!-mal védi e4-et, NE üss le — tolj tovább 2...d4!-gyel! Elűzöd a huszárt, majd 3...e5!-tel hatalmas térfölényt szerzel a centrumban!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "Scandinavian Defense.", commentHu: "Skandináv védelem." },
        { san: "Nc3", comment: "Super common at 600–1200 Elo — White reflexively defends e4.", commentHu: "Rendkívül gyakori 600–1200 között: Világos reflexből védi e4-et." },
        { san: "d4", comment: "SEIZE SPACE WITH TEMPO! Kick the c3 knight immediately!", commentHu: "TÉRNYERÉS TEMPÓVAL! Azonnal elűzöd a c3 huszárt!", badge: "key", arrows: [{ orig: "d4", dest: "c3", brush: "red" }] },
        { san: "Nce2", comment: "White's knight drops to an awkward square blocking the f1 bishop.", commentHu: "Világos huszárja kényelmetlen mezőre szorul, elzárva a saját f1 futóját." },
        { san: "e5", comment: "CEMENT THE CENTER! Now you control a massive chunk of the board!", commentHu: "BEBETONOZOD A CENTRUMOT! Hatalmas térelőnyöd van már a 3. lépésben!", badge: "key" },
        { san: "Ng3", comment: "White tries to untangle.", commentHu: "Világos próbál kibontakozni." },
        { san: "Be6", comment: "Develop actively controlling c4 and d5.", commentHu: "Aktív fejlesztés, kontrollálva c4-et és d5-öt." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "f6", comment: "Solidify e5 — follow with ...c5, ...Nc6, ...Qd7, and ...O-O-O with an overwhelming space advantage!", commentHu: "Megerősíted e5-öt — utána ...c5, ...Nc6, ...Qd7, elsöprő térfölénnyel!" },
      ],
    },
    // 3. 600-1000 vs 2.d4?! Blackmar-Diemer Gambit
    {
      id: "scandi-600-d4-bdg",
      name: "vs 2.d4?! Blackmar–Diemer Gambit",
      nameHu: "2.d4?! Blackmar–Diemer csel ellen",
      subtitle: "Accept the free e4 pawn and shut down White's gambit cold with ...Bf5!",
      subtitleHu: "Fogadd el az ingyen e4 gyalogot és fojtsd meg a cselt ...Bf5!-tel",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "Accept 2...dxe4! bravely. After 3.Nc3 Nf6 4.f3 (trying to open the f-file), simply play 4...exf3 5.Nxf3 Bf5! (or 4...Bf5!). You stay a clean pawn up with zero weaknesses and easy development!",
      planSummaryHu: "Fogadd el bátran 2...dxe4!-gyel! 3.Nc3 Nf6 4.f3 ellen üss 4...exf3 5.Nxf3, majd jön 5...Bf5! és ...e6 — tiszta gyalogelőnyben maradsz, nulla gyengeséggel!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "Scandinavian Defense.", commentHu: "Skandináv védelem." },
        { san: "d4", comment: "Blackmar–Diemer Gambit (or a beginner blundering e4!).", commentHu: "Blackmar–Diemer csel (vagy kezdő hiba, amivel elnézi e4-et!)." },
        { san: "dxe4", comment: "ALWAYS ACCEPT! Free central pawn!", commentHu: "MINDIG FOGADD EL! Ingyen centrumgyalog!", badge: "key" },
        { san: "Nc3", comment: "White attacks e4.", commentHu: "Világos támadja e4-et." },
        { san: "Nf6", comment: "Defend e4 naturally while developing!", commentHu: "Természetes fejlesztés, amely védi e4-et!" },
        { san: "f3", comment: "The gambit strike — White wants open files for a quick attack.", commentHu: "A csel áttörése: Világos nyitott f-vonalat keres." },
        { san: "exf3", comment: "Take cleanly — don't be afraid!", commentHu: "Üss le bátran!" },
        { san: "Nxf3", comment: "White recaptures.", commentHu: "Világos huszárral üt vissza." },
        { san: "Bf5", comment: "THE GOLDEN REFUTATION! Get the c8 bishop outside before ...e6, ...c6, ...Nbd7 — a clean extra pawn and rock-solid fortress!", commentHu: "AZ ARANY-CÁFOLAT! Kihozod a c8 futót ...e6 előtt — tiszta gyalogelőny és bevehetetlen erőd!", badge: "key", arrows: [{ orig: "c8", dest: "f5", brush: "green" }] },
      ],
    },
    // 4. 1000-1400 Classical 3...Qa5 Mainline
    {
      id: "scandi-1000-qa5-main",
      name: "Classical 3...Qa5 Mainline (Caro-Kann Shell)",
      nameHu: "Klasszikus 3...Qa5 főváltozat (Caro-Kann védőfal)",
      subtitle: "The timeless Scandinavian blueprint: Qa5, ...Nf6, ...Bf5, ...c6, and ...e6!",
      subtitleHu: "Az örökzöld Skandináv tervrajz: Qa5, ...Nf6, ...Bf5, ...c6 és ...e6!",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "After 2.exd5 Qxd5 3.Nc3 Qa5, memorize this bulletproof 4-move shell: ...Nf6, ...Bf5 (or ...Bg4), ...c6! (opening the queen's escape lane to c7!), and ...e6. Zero weaknesses, effortless development!",
      planSummaryHu: "2.exd5 Qxd5 3.Nc3 Qa5 után jegyezd meg a 4 golyóálló lépést: ...Nf6, ...Bf5 (vagy ...Bg4), ...c6! (megnyitva a vezér c7 menekülőútját!) és ...e6. Nulla gyengeség!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "Scandinavian Defense.", commentHu: "Skandináv védelem." },
        { san: "exd5", comment: "White's #1 move across every Elo bracket.", commentHu: "Világos 1. számú válasza minden Élő-sávban." },
        { san: "Qxd5", comment: "Recapture cleanly — fighting actively right away.", commentHu: "Tiszta visszaütés — aktív játék már a 2. lépésben." },
        { san: "Nc3", comment: "White develops with tempo on your queen.", commentHu: "Világos tempóval fejlődik a vezéred ellen." },
        { san: "Qa5", comment: "THE CLASSICAL MAINLINE! Pins the c3 knight to the king and keeps pressure on the a5–e1 diagonal.", commentHu: "A KLASSZIKUS FŐVÁLTOZAT! Kellemetlen nyomást tart az a5–e1 átlón és szabadon hagyja d8-at.", badge: "key" },
        { san: "d4", comment: "White claims the center.", commentHu: "Világos centrumot foglal." },
        { san: "Nf6", comment: "Natural development controlling d5 and e4.", commentHu: "Természetes fejlesztés, kontrollálva d5-öt és e4-et." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Bf5", comment: "FREE YOUR LIGHT-SQUARED BISHOP! Just like the Caro-Kann, always bring c8 out BEFORE ...e6!", commentHu: "SZABADÍTSD KI A FUTÓDAT! Akárcsak a Caro-Kannban, mindig ...e6 ELŐTT hozd ki a c8 futót!", badge: "key", arrows: [{ orig: "c8", dest: "f5", brush: "green" }] },
        { san: "Bc4", comment: "White develops aggressively.", commentHu: "Világos agresszívan fejlődik." },
        { san: "e6", comment: "Rock-solid! Lock down the dark squares.", commentHu: "Sziklaszilárd! Bebetonozod a centrumot." },
        { san: "Bd2", comment: "WATCH OUT! White sets up a discovered attack with Nd5!", commentHu: "VIGYÁZAT! Világos Nd5! felfedett támadásra készül a vezéred ellen!" },
        { san: "c6", comment: "GOLDEN SAFETY MOVE! Opens the c7 escape square for your queen AND completes the bulletproof c6–e6 Caro-Kann pyramid!", commentHu: "ARANY BIZTONSÁGI LÉPÉS! Megnyitja a c7 menekülőutat a vezérnek ÉS befejezi a golyóálló c6–e6 Caro-Kann piramist!", badge: "key", highlights: [{ square: "c7", brush: "green" }] },
      ],
    },
    // 5. 1000-1400 Modern 3...Qd6 (John Bartholomew)
    {
      id: "scandi-1000-qd6-modern",
      name: "Modern 3...Qd6 System (Gubinsky–Melts)",
      nameHu: "Modern 3...Qd6 rendszer (Gubinsky–Melts)",
      subtitle: "IM John Bartholomew's ultra-reliable weapon avoiding ALL Qa5 queen traps!",
      subtitleHu: "John Bartholomew golyóálló fegyvere — elkerül minden Qa5 vezércsapdát!",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "3...Qd6 looks unusual, yet it is astonishingly solid! Your queen stays centralized eyeing e5/h2, you never worry about Bd2+Nd5 discoveries, and ...Nf6, ...c6 (or ...a6), ...Bf5/Bg4, ...Nbd7 give smooth equality.",
      planSummaryHu: "A 3...Qd6 meglepő, mégis hihetetlenül stabil! A vezéred centrumban marad, SOHA nem kell félned a Bd2+Nd5 csapdától, és ...Nf6, ...c6, ...Bf5/Bg4 tökéletes fejlődést ad!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qd6", comment: "THE MODERN 3...Qd6! Completely immune to Bd2 discoveries and supports a fast ...e5 break later!", commentHu: "A MODERN 3...Qd6! Teljesen immunis a Bd2 felfedett támadásokra, és támogatja a későbbi ...e5-öt!", badge: "key" },
        { san: "d4", comment: "White takes central space.", commentHu: "Világos teret foglal." },
        { san: "Nf6", comment: "Develop cleanly.", commentHu: "Tiszta fejlesztés." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "c6", comment: "STOP Nb5! Creates a solid Caro-Kann shell and gives your queen a cozy home on c7 if needed!", commentHu: "STOP Nb5! Felépíti a szilárd Caro-Kann falat és biztonságos c7 mezőt ad a vezérnek!", badge: "key", highlights: [{ square: "b5", brush: "green" }] },
        { san: "g3", comment: "White prepares Bf4 chasing your queen.", commentHu: "Világos Bf4-gyel próbálná zaklatni a vezért." },
        { san: "Bf5", comment: "Beat White to the diagonal! Next come ...e6, ...Nbd7, ...Be7, and ...O-O — effortless harmony!", commentHu: "Megelőzöd a f4-h2 átlón! Utána ...e6, ...Nbd7, ...Be7, ...O-O — hibátlan harmónia!", badge: "idea" },
      ],
    },
    // 6. 1000-1400 Bulletproof 3...Qd8 Retreat
    {
      id: "scandi-1000-qd8",
      name: "Classical 3...Qd8 Retreat (Zero-Risk Fortress)",
      nameHu: "Klasszikus 3...Qd8 visszavonulás (Nulla kockázatú erőd)",
      subtitle: "Played by Magnus Carlsen & Kramnik — pure Caro-Kann solidity with zero queen targets!",
      subtitleHu: "Magnus Carlsen és Kramnyik fegyvere — tiszta Caro-Kann szilárdság vezércélpont nélkül",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "Hate getting your queen chased around? Retreat straight home with 3...Qd8! White's c3 knight actually blocks their own c-pawn, while you build a rock-solid ...Nf6, ...Bf5/Bg4, ...c6, ...e6 fortress!",
      planSummaryHu: "Utálod, ha kergetik a vezéredet? Vonulj vissza egyenesen 3...Qd8!-ra! Világos c3 huszárja elzárja a saját c-gyalogját, te pedig ...Nf6, ...Bf5/g6, ...c6, ...e6 betonvárat építesz!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qd8", comment: "ZERO-RISK FORTRESS! White gets ZERO further tempi on your queen, and their c-pawn is blocked by Nc3!", commentHu: "NULLA KOCKÁZATÚ ERŐD! Világos egyetlen extra tempót sem kap a vezéreden, a c3 huszár pedig elzárja a c-gyalogját!", badge: "key" },
        { san: "d4", comment: "White occupies the center.", commentHu: "Világos elfoglalja a centrumot." },
        { san: "Nf6", comment: "Develop cleanly.", commentHu: "Tiszta fejlesztés." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Bg4", comment: "Pin f3 actively BEFORE playing ...e6!", commentHu: "Aktívan átkötöd f3-at még ...e6 előtt!", badge: "idea", arrows: [{ orig: "g4", dest: "d1", brush: "green" }] },
        { san: "h3", comment: "White questions the bishop.", commentHu: "Világos rákérdez a futóra." },
        { san: "Bxf3", comment: "Trade happily and lock down the dark squares with ...c6, ...e6, ...Nbd7, and ...Be7!", commentHu: "Nyugodtan cserélj! Ezután ...c6, ...e6, ...Nbd7 — bevehetetlen sötétmezős erőd!" },
      ],
    },
    // 7. 1000-1400 Modern 2...Nf6 Mainline
    {
      id: "scandi-1000-nf6-modern",
      name: "Modern Scandinavian (2...Nf6 3.d4 Nxd5)",
      nameHu: "Modern Skandináv (2...Nf6 3.d4 Nxd5)",
      subtitle: "Skip moving your queen completely — fight actively with pieces!",
      subtitleHu: "Ne mozgasd a vezéredet korán — harcolj gyors, aktív figurafejlesztéssel!",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Don't want to recapture with your queen on move 2? Play 2...Nf6! Against 3.d4 Nxd5 4.Nf3, develop actively with 4...Bg4 (or 4...Bf5) followed by ...e6, ...Be7, ...O-O, and ...c5!",
      planSummaryHu: "Nem akarsz vezérrel visszaütni a 2. lépésben? Játssz 2...Nf6!-ot! 3.d4 Nxd5 4.Nf3 után 4...Bg4 (vagy 4...Bf5), ...e6, ...Be7 és ...c5! villámgyors ellenjátékot ad!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Nf6", comment: "THE MODERN SCANDINAVIAN! Develop a piece instead of exposing your queen!", commentHu: "A MODERN SKANDINÁV! Figurát fejlesztesz ahelyett, hogy kitennéd a vezéredet!", badge: "key" },
        { san: "d4", comment: "White's most solid and popular club reply.", commentHu: "Világos legnépszerűbb és legszolidabb válasza." },
        { san: "Nxd5", comment: "Recapture cleanly with the knight.", commentHu: "Huszárral ütsz vissza." },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Bg4", comment: "ACTIVE PIN! Immediately creates dynamic tension against White's center!", commentHu: "AKTÍV ÁTKÖTÉS! Azonnal dinamikus nyomást tesz Világos centrumára!", badge: "key", arrows: [{ orig: "g4", dest: "d1", brush: "green" }] },
        { san: "Be2", comment: "White unpins.", commentHu: "Világos feloldja az átkötést." },
        { san: "e6", comment: "Solidify and prepare ...Be7, ...O-O, and ...c5!", commentHu: "Stabilizálj — jön ...Be7, ...O-O és a felszabadító ...c5! áttörés!" },
        { san: "O-O", comment: "White castles.", commentHu: "Világos sáncol." },
        { san: "Be7", comment: "Smooth development — next come ...O-O and ...c5 with an easy, active game!", commentHu: "Gördülékeny fejlődés — ...O-O és ...c5 után teljesen egyenlő, aktív állásod van!" },
      ],
    },
    // 8. 1400-1800 vs 4.b4?! Leonhardt Gambit
    {
      id: "scandi-1400-leonhardt",
      name: "vs 4.b4?! Leonhardt Gambit (Snatch & Consolidate!)",
      nameHu: "4.b4?! Leonhardt-csel ellen (Elfogadás és konszolidáció!)",
      subtitle: "Defusing White's sneaky queenside gambit cleanly and keeping the extra pawn",
      subtitleHu: "Világos alattomos vezérszárnyi cselének tiszta hatástalanítása gyalogelőnnyel",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Online blitz players love 4.b4?! hoping to trap or harass your queen. Calmly take 4...Qxb4 5.Rb1 and retreat cleanly to 5...Qd6! (or 5...Qa5) — you stay a clean pawn up with zero weaknesses!",
      planSummaryHu: "Online villámpartikban gyakori a 4.b4?! trükk. Üsd le nyugodtan 4...Qxb4!, majd 5.Rb1-re vonulj biztonságos 5...Qd6!-ra — tiszta gyalogelőnyben maradsz, nulla hátránnyal!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qa5", comment: "3...Qa5.", commentHu: "3...Qa5." },
        { san: "b4", comment: "THE LEONHARDT GAMBIT! Popular online trap hoping to overwhelm Black on the b-file.", commentHu: "A LEONHARDT-CSEL! Népszerű online csapda a b-vonal gyors megnyitására.", badge: "trap" },
        { san: "Qxb4", comment: "ACCEPT WITH CONFIDENCE! Don't retreat passively when the pawn is completely free!", commentHu: "FOGADD EL BÁTRAN! Ez egy tiszta, biztonságos pluszgyalog!", badge: "key" },
        { san: "Rb1", comment: "White attacks the queen with tempo.", commentHu: "Világos tempóval támadja a vezért." },
        { san: "Qd6", comment: "ICE-COLD RETREAT! Guards b7, avoids Nb5 traps, and lets you develop ...Nf6, ...c6, ...e6 cleanly!", commentHu: "JÉGHIDEG VISSZAVONULÁS! Biztonságban tartja a vezért, és ...Nf6 + ...e6 után egyszerűen gyalogelőnyben nyersz!", badge: "key" },
        { san: "Nf3", comment: "White develops.", commentHu: "Világos fejlődik." },
        { san: "Nf6", comment: "Develop, castle, trade pieces, and enjoy your clean extra pawn!", commentHu: "Fejlessz, sáncolj, cserélj figurákat — a tiszta gyalogelőnyöd megnyeri a partit!" },
      ],
    },
    // 9. 1400-1800 Portuguese Gambit (2...Nf6 3.d4 Bg4!)
    {
      id: "scandi-1400-portuguese",
      name: "Portuguese Gambit (2...Nf6 3.d4 Bg4!)",
      nameHu: "Portugál csel (2...Nf6 3.d4 Bg4!)",
      subtitle: "Razor-sharp gambit unleashing blistering piece activity and ...O-O-O attacks!",
      subtitleHu: "Borotvaéles csel villámgyors fejlődéssel és ...O-O-O támadással",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "Want maximum fireworks against 1.e4? Play 2...Nf6 3.d4 Bg4!! Attacking White's queen immediately! After 4.f3 Bf5 5.Bb5+ Nbd7 6.c4 e6!, you sacrifice a pawn for explosive piece development and lethal attacks!",
      planSummaryHu: "Maximális tűzijátékra vágysz 1.e4 ellen? 2...Nf6 3.d4 Bg4!! azonnal a vezérre csap! 4.f3 Bf5 5.Bb5+ Nbd7 6.c4 e6! után egy gyalogért elsöprő aktivitást és halálos támadást kapsz!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Nf6", comment: "Modern Scandinavian.", commentHu: "Modern Skandináv." },
        { san: "d4", comment: "White stakes out the center.", commentHu: "Világos centrumot foglal." },
        { san: "Bg4", comment: "THE PORTUGUESE GAMBIT!! Ignore the d5 pawn and attack White's queen with instant tempo!", commentHu: "A PORTUGÁL CSEL!! Ne törődj a d5 gyaloggal — azonnal támadd Világos vezérét tempóval!", badge: "brilliant", arrows: [{ orig: "g4", dest: "d1", brush: "red" }] },
        { san: "f3", comment: "White's most natural move, kicking the bishop (weakening e3 and the king!).", commentHu: "Világos legtermészetesebb válasza — de elgyengíti az e3 mezőt és a királyát!" },
        { san: "Bf5", comment: "Attack d5 and c2!", commentHu: "Támadod d5-öt és c2-t!" },
        { san: "Bb5+", comment: "White checks before defending d5.", commentHu: "Világos sakkot ad." },
        { san: "Nbd7", comment: "Develop cleanly while shielding the check.", commentHu: "Fejlesztő közbelépés." },
        { san: "c4", comment: "White tries to hold the extra pawn.", commentHu: "Világos próbálja megtartani a gyalogot." },
        { san: "e6", comment: "SHATTER THE CENTER! After 7.dxe6 Bxe6, Black's bishops and ...Bb4+ / ...O-O-O overwhelm White!", commentHu: "ROBBANTSD A CENTRUMOT! 7.dxe6 Bxe6 után Sötét futópárja és gyors sánca elsöpri Világost!", badge: "key" },
      ],
    },
    // 10. 1400-1800 Classical 3...Qa5 with ...Bg4 & ...O-O-O
    {
      id: "scandi-1400-qa5-bg4",
      name: "Sharp 3...Qa5 with 5...Bg4 & Queenside Castling (...O-O-O!)",
      nameHu: "Éles 3...Qa5 — 5...Bg4 és hosszú sáncos támadás (...O-O-O!)",
      subtitle: "Turning the solid Scandinavian into an aggressive fighting weapon!",
      subtitleHu: "Hogyan alakítsd a szolid Skandinávot éles nyerőfegyverré hosszú sánccal",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Instead of passive ...Bf5 and short castling, pin with 5...Bg4!, play ...Nc6, and castle LONG (...O-O-O)! Your rook lands straight on the open d-file targeting White's d4 pawn!",
      planSummaryHu: "Rövid sánc helyett játssz 5...Bg4!-et, ...Nc6-ot és hosszú sáncot (...O-O-O)! A bástyád azonnal a nyitott d-vonalra érkezik, röntgenben tartva Világos d4 gyalogját és vezérét!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qa5", comment: "3...Qa5.", commentHu: "3...Qa5." },
        { san: "d4", comment: "4.d4.", commentHu: "4.d4." },
        { san: "Nf6", comment: "4...Nf6.", commentHu: "4...Nf6." },
        { san: "Nf3", comment: "5.Nf3.", commentHu: "5.Nf3." },
        { san: "Bg4", comment: "FIGHTING CHOICE! Pins f3 and prepares rapid ...Nc6 and ...O-O-O!", commentHu: "HARCOS VÁLASZTÁS! Átköti f3-at és villámgyors ...Nc6 + ...O-O-O-t készít elő!", badge: "key" },
        { san: "h3", comment: "White tests the bishop.", commentHu: "Világos rákérdez a futóra." },
        { san: "Bh5", comment: "Keep the pin alive!", commentHu: "Tartsd fenn az átkötést!" },
        { san: "g4", comment: "White pushes aggressively.", commentHu: "Világos agresszívan tolja g4-et." },
        { san: "Bg6", comment: "Safe on g6 eyeing c2 — next come ...Nc6, ...e6, and ...O-O-O exploiting White's weakened kingside!", commentHu: "Biztonságban g6-on, c2-re célozva — jön ...Nc6 és ...O-O-O Világos meggyengült királyszárnya ellen!", badge: "idea" },
      ],
    },
    // 11. 1800-2000+ Critical GM Test vs 3...Qa5: 6.Ne5 c6 7.g4?! Be6!
    {
      id: "scandi-1800-qa5-ne5",
      name: "2000+ Critical Test: 6.Ne5 c6 7.g4?! Be6! (Tiviakov Antidote)",
      nameHu: "2000+ kritikus teszt: 6.Ne5 c6 7.g4?! Be6! (Tiviakov-ellenszer)",
      subtitle: "Defusing White's fiercest GM attacking line with icy precision",
      subtitleHu: "Világos legveszélyesebb nagymesteri támadásának jéghideg semlegesítése",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Strong 1800–2200 players attack 5...Bf5 with 6.Ne5 c6 7.g4! trying to overwhelm your bishop. Drop calmly to 7...Be6! (not ...Bg6? which runs into h4-h5!). Now White's g4 pawn is a huge weakness and ...Nbd7 equalizes effortlessly!",
      planSummaryHu: "Erős ellenfelek 6.Ne5 c6 7.g4!-gyel rohamozzák az f5 futódat. Vonulj nyugodtan 7...Be6!-ra (NE 7...Bg6?-ra, mert h4-h5 jönne)! Világos g4 gyalogja legyengült, és ...Nbd7-tel azonnal kiegyenlítesz!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qa5", comment: "3...Qa5.", commentHu: "3...Qa5." },
        { san: "d4", comment: "4.d4.", commentHu: "4.d4." },
        { san: "Nf6", comment: "4...Nf6.", commentHu: "4...Nf6." },
        { san: "Nf3", comment: "5.Nf3.", commentHu: "5.Nf3." },
        { san: "Bf5", comment: "5...Bf5.", commentHu: "5...Bf5." },
        { san: "Ne5", comment: "The #1 2000+ GM test — preparing Nc4 and g4!", commentHu: "Az 1. számú 2000+ nagymesteri teszt: Nc4-et és g4-et készít elő!" },
        { san: "c6", comment: "MANDATORY! Opens c7 for the queen and covers d5/b5!", commentHu: "KÖTELEZŐ! Megnyitja c7-et a vezérnek és fedezi d5-öt!", badge: "key" },
        { san: "g4", comment: "Aggressive kingside lunge!", commentHu: "Agresszív királyszárnyi roham!" },
        { san: "Be6", comment: "TIVIAKOV'S GOLDEN RETREAT! Eyes g4, supports d5, and completely avoids h4-h5 harassment!", commentHu: "TIVIAKOV ARANY-VISSZAVONULÁSA! g4-re néz, támogatja d5-öt és elkerüli a h4–h5-öt!", badge: "brilliant", arrows: [{ orig: "e6", dest: "g4", brush: "green" }] },
        { san: "Nc4", comment: "White attacks the queen.", commentHu: "Világos megtámadja a vezért." },
        { san: "Qc7", comment: "Tucked safely on c7 — next come ...Nbd7, ...g6, ...Bg7, and ...O-O attacking White's overextended kingside!", commentHu: "Biztonságban a c7-en — jön ...Nbd7, ...g6 és ...Bg7 Világos meggyengült királyszárnya ellen!" },
      ],
    },
    // 12. 1800-2000+ Modern 3...Qd6 Sharp 5...a6! System
    {
      id: "scandi-1800-qd6-a6",
      name: "2000+ Modern 3...Qd6 Sharp System (5...a6! & ...O-O-O!)",
      nameHu: "2000+ Modern 3...Qd6 éles rendszer (5...a6! és ...O-O-O!)",
      subtitle: "Fighting for a win with Black using ...a6, ...Bg4, ...Nc6, and ...O-O-O!",
      subtitleHu: "Nyerésre játszó 3...Qd6 elmélet ...a6, ...Bg4, ...Nc6 és ...O-O-O felállással",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Instead of quiet 5...c6, play 5...a6!! Stopping Nb5 while keeping c6 free for your b8 knight! Follow with ...Bg4, ...Nc6 (hammering d4!), and ...O-O-O for a sharp, winning dynamic battle!",
      planSummaryHu: "A nyugodt 5...c6 helyett az éles 5...a6!! megállítja az Nb5-öt, miközben szabadon hagyja c6-ot a huszárodnak! Jön ...Bg4, ...Nc6 (d4 elleni nyomás!) és ...O-O-O!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qd6", comment: "Modern 3...Qd6.", commentHu: "Modern 3...Qd6." },
        { san: "d4", comment: "4.d4.", commentHu: "4.d4." },
        { san: "Nf6", comment: "4...Nf6.", commentHu: "4...Nf6." },
        { san: "Nf3", comment: "5.Nf3.", commentHu: "5.Nf3." },
        { san: "a6", comment: "THE DYNAMIC 2000+ WEAPON! Stops Nb5 AND leaves c6 wide open for ...Nc6 hitting d4!", commentHu: "A DINAMIKUS 2000+ FEGYVER! Megállítja az Nb5-öt ÉS szabadon hagyja c6-ot a ...Nc6 huszárnak!", badge: "brilliant" },
        { san: "g3", comment: "White prepares Bf4.", commentHu: "Világos Bf4-re készül." },
        { san: "Bg4", comment: "Pin f3 immediately!", commentHu: "Azonnal átkötöd f3-at!" },
        { san: "Bg2", comment: "White fianchettoes.", commentHu: "Világos fianchettózik." },
        { san: "Nc6", comment: "PRESSURE d4! Next move ...O-O-O puts the d8 rook straight opposite White's d4 pawn — razor-sharp counterplay!", commentHu: "NYOMÁS d4-RE! A következő lépésben ...O-O-O röntgenezi d4-et — borotvaéles ellenjáték!", badge: "key", arrows: [{ orig: "c6", dest: "d4", brush: "red" }] },
      ],
    },
    // 13. Trap We Set: The Icelandic Gambit Knockout (7...Qxd4!!)
    {
      id: "scandi-trap-set-icelandic",
      name: "Trap We Set: The Icelandic Gambit Knockout (6...Ne4! & 7...Qxd4!!)",
      nameHu: "Csapda, amit mi állítunk: Az Izlandi csel kiütése (6...Ne4! és 7...Qxd4!!)",
      subtitle: "Punishing 3.c4 pawn-holders with a lightning-fast central tactical ambush!",
      subtitleHu: "A 3.c4 gyalogvédők megbüntetése villámgyors centrális taktikai csapdával",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "trap",
      planSummary: "When White tries to cling to the d5 pawn with 2...Nf6 3.c4, launch the Icelandic Gambit 3...e6! 4.dxe6 Bxe6 5.d4 Bb4+ 6.Nc3 Ne4!. If White casually plays 7.Bd2??, smash them with 7...Qxd4!! threatening ...Qxf2#!",
      planSummaryHu: "Ha Világos 2...Nf6 3.c4-gyel tartaná a gyalogot, indítsd el az Izlandi cselt: 3...e6! 4.dxe6 Bxe6 5.d4 Bb4+ 6.Nc3 Ne4!. Ha Világos óvatlanul 7.Bd2??-t lép, jön a gyilkos 7...Qxd4!! ...Qxf2# mattfényegetéssel!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Nf6", comment: "Modern Scandinavian.", commentHu: "Modern Skandináv." },
        { san: "c4", comment: "White greedily defends d5.", commentHu: "Világos mohón megtartja a d5 gyalogot." },
        { san: "e6", comment: "THE ICELANDIC GAMBIT!! Offer a pawn to blast open every central line!", commentHu: "AZ IZLANDI CSEL!! Gyalogáldozat az összes centrális vonal azonnali felnyitásáért!", badge: "brilliant" },
        { san: "dxe6", comment: "White accepts.", commentHu: "Világos elfogadja." },
        { san: "Bxe6", comment: "Instant development aiming at c4!", commentHu: "Villámgyors fejlesztés c4-re célozva!" },
        { san: "d4", comment: "White builds a huge pawn center.", commentHu: "Világos nagy centrumot épít." },
        { san: "Bb4+", comment: "Check with tempo! Every Black piece leaps into action!", commentHu: "Sakk tempóval! Sötét minden figurája támadásba lendül!" },
        { san: "Nc3", comment: "White blocks.", commentHu: "Világos közbelép." },
        { san: "Ne4", comment: "PILE ONTO THE PINNED KNIGHT! Setting a deadly trap against 7.Bd2??!", commentHu: "NYOMÁS AZ ÁTKÖTÖTT HUSZÁRRA! Halálos csapdát állít a 7.Bd2?? ellen!", badge: "trap", arrows: [{ orig: "e4", dest: "c3", brush: "red" }] },
        { san: "Bd2", comment: "NATURAL BLUNDER! Blocks the d1 queen from defending the d4 pawn!", commentHu: "TERMÉSZETES HIBA! Elzárja a d1 vezért a d4 gyalog védelmétől!", badge: "mistake" },
        { san: "Qxd4", comment: "KNOCKOUT!! Wins d4 cleanly AND threatens 8...Qxf2# checkmate! White's game collapses!", commentHu: "KIÜTÉS!! Tisztán elviszi d4-et ÉS 8...Qxf2# matttal fenyeget! Világos állása összeomlik!", badge: "brilliant", arrows: [{ orig: "d4", dest: "f2", brush: "red" }] },
      ],
    },
    // 14. Trap to Avoid: Don't Get Your Qa5 Trapped by Bd2 + Nd5!
    {
      id: "scandi-trap-avoid-nd5",
      name: "Trap to Avoid: NEVER Let Bd2 + Nd5! Trap Your Qa5!",
      nameHu: "Csapda, amit kerülj el: SOHA ne hagyd, hogy Bd2 + Nd5! becsapdázza a vezéredet!",
      subtitle: "Why early ...c6! is your #1 insurance policy in the 3...Qa5 Scandinavian",
      subtitleHu: "Miért a korai ...c6! az 1. számú életbiztosításod a 3...Qa5 Skandinávban",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "Whenever White plays Bd2 lining up opposite your a5 queen, NEVER ignore the discovered attack Nd5! (which attacks your queen AND c7!). Always play ...c6! early so your queen slides smoothly to c7!",
      planSummaryHu: "Amint Világos Bd2-vel szembeáll az a5 vezéreddel, SOHA ne feledkezz meg az Nd5! felfedett támadásról! Mindig lépj időben ...c6!-ot — így a vezéred biztonságban menekül c7-re!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qa5", comment: "3...Qa5.", commentHu: "3...Qa5." },
        { san: "d4", comment: "4.d4.", commentHu: "4.d4." },
        { san: "Nf6", comment: "4...Nf6.", commentHu: "4...Nf6." },
        { san: "Nf3", comment: "5.Nf3.", commentHu: "5.Nf3." },
        { san: "Bf5", comment: "5...Bf5.", commentHu: "5...Bf5." },
        { san: "Bc4", comment: "6.Bc4.", commentHu: "6.Bc4." },
        { san: "e6", comment: "6...e6.", commentHu: "6...e6." },
        { san: "Bd2", comment: "DANGER TRAP! Threatens 8.Nd5! attacking your queen AND c7 — if you lazily play 7...Nc6?? you lose big material!", commentHu: "VESZÉLY-CSAPDA! 8.Nd5! felfedett támadással fenyeget a vezéred és c7 ellen — 7...Nc6?? súlyos anyagot veszít!", badge: "trap", arrows: [{ orig: "d2", dest: "a5", brush: "red" }, { orig: "c3", dest: "d5", brush: "red" }] },
        { san: "c6", comment: "THE GOLDEN SHIELD! Stops Nd5! completely AND opens c7 for your queen — zero traps left!", commentHu: "AZ ARANYPAJZS! Teljesen megállítja az Nd5!-öt ÉS megnyitja a c7 menekülőutat — a csapda halott!", badge: "key", highlights: [{ square: "d5", brush: "green" }, { square: "c7", brush: "green" }] },
      ],
    },
    // 15. Middlegame Plan: The Caro-Kann Pawn Structure Blueprint
    {
      id: "scandi-mid-carokann-plan",
      name: "Middlegame Plan: Mastering the Caro-Kann Structure (c6–e6 & ...c5!)",
      nameHu: "Középjáték-terv: A Caro-Kann gyalogstruktúra uralma (c6–e6 és ...c5!)",
      subtitle: "How to convert your rock-solid Scandinavian shell into a winning middlegame & endgame",
      subtitleHu: "Hogyan váltsd át a sziklaszilárd Skandináv felállást nyerő közép- és végjátékra",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "middlegame",
      planSummary: "The secret of Scandinavian mastery is recognizing you are playing a Caro-Kann structure! Keep c6 + e6 solid, trade off White's strong light-squared bishop (...Bf5/Bg6 or ...Bxd3), put rooks on d8 and c8, and unleash ...c5! or ...e5! at the perfect moment!",
      planSummaryHu: "A Skandináv mesterszintű titka: valójában Caro-Kann gyalogszerkezetet játszol! Tartsd szilárdan a c6–e6 falat, cseréld le Világos jó világosmezős futóját, tedd a bástyát d8-ra, majd a megfelelő pillanatban robbants ...c5!-tel!",
      moves: [
        { san: "e4", comment: "1.e4.", commentHu: "1.e4." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "exd5", comment: "2.exd5.", commentHu: "2.exd5." },
        { san: "Qxd5", comment: "2...Qxd5.", commentHu: "2...Qxd5." },
        { san: "Nc3", comment: "3.Nc3.", commentHu: "3.Nc3." },
        { san: "Qa5", comment: "3...Qa5.", commentHu: "3...Qa5." },
        { san: "d4", comment: "4.d4.", commentHu: "4.d4." },
        { san: "Nf6", comment: "4...Nf6.", commentHu: "4...Nf6." },
        { san: "Nf3", comment: "5.Nf3.", commentHu: "5.Nf3." },
        { san: "Bf5", comment: "Free the c8 bishop.", commentHu: "A c8 futó kijön." },
        { san: "Bd3", comment: "White offers a bishop trade.", commentHu: "Világos futócserét kínál." },
        { san: "Bxd3", comment: "TRADE HAPPILY! Just like the Caro-Kann, removing White's light-squared bishop kills their kingside attack!", commentHu: "ÖRÖMMEL CSERÉLJ! Akárcsak a Caro-Kannban, Világos elveszíti a legjobb támadó futóját!", badge: "key" },
        { san: "Qxd3", comment: "White recaptures.", commentHu: "Világos visszaüt." },
        { san: "e6", comment: "Lock in the Caro-Kann fortress.", commentHu: "Bebetonozod a Caro-Kann erődöt." },
        { san: "O-O", comment: "White castles.", commentHu: "Világos sáncol." },
        { san: "c6", comment: "Complete the rock-solid c6–e6 pyramid — next come ...Nbd7, ...Be7, ...O-O, ...Rfd8, and the liberating ...c5! break!", commentHu: "Teljes a c6–e6 piramis! Következik ...Nbd7, ...Be7, ...O-O, ...Rfd8 és a felszabadító ...c5! áttörés!", badge: "idea", arrows: [{ orig: "c6", dest: "c5", brush: "green" }] },
      ],
    },
  ];

  const pawnStructures = [
    {
      id: "scandi-ps-carokann-shell",
      name: { hu: "Skandináv–Caro-Kann szerkezet (c6–e6 vs d4)", en: "Scandinavian–Caro-Kann Structure (c6–e6 vs d4)" },
      subtitle: { hu: "Sziklaszilárd c6–e6 fal, nyitott d-vonal és a ...c5! áttörés", en: "Rock-solid c6–e6 shell, open d-file & the ...c5! break" },
      fen: fenAfter(["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "Bf5", "Bd3", "Bxd3", "Qxd3", "e6", "O-O", "c6", "Bd2", "Qc7", "Rfe1", "Nbd7"]),
      orientation: "black",
      summary: {
        hu: "Mauricio Flores Rios kiemeli: a Skandináv védelem 90%-ban azonos a Klasszikus Caro-Kann szerkezettel! Sötétnek nulla gyaloggyengesége van, a c6–e6 fal teljesen lezárja Világos figuráit, és minden figuracsere Sötét végjátékát erősíti.",
        en: "Flores Rios's golden insight: the Scandinavian shares the exact DNA of the Classical Caro-Kann! Black has zero pawn weaknesses, c6–e6 blunts White's pieces, and every trade favors Black's rock-solid endgame.",
      },
      keyBreaks: [
        { hu: "...c6-c5! — az 1. számú felszabadító áttörés Világos d4 centruma ellen", en: "...c6-c5! — the #1 liberating pawn break undermining White's d4 pawn" },
        { hu: "...e6-e5 — másodlagos törés, ha a vezér d6-on vagy c7-en áll és Világos passzívan játszik", en: "...e6-e5 — secondary central break whenever White plays too passively" },
      ],
      whitePlans: [
        { hu: "d4-d5 áttörés vagy Ne4–Ne5 királyszárnyi támadás indítása, mielőtt Sötét konszolidál", en: "Push d4-d5 or plant Ne5 for a kingside attack before Black consolidates" },
        { hu: "A figurák táblán tartása — végjátékban Világos előnye elillan!", en: "Keep pieces on the board — trades favor Black's clean structure" },
      ],
      blackPlans: [
        { hu: "Világos jó világosmezős futójának lecserélése, gyors sánc és ...c5! áttörés", en: "Trade off White's light-squared bishop, castle safely, and break with ...c5!" },
        { hu: "Nyomás a félig nyitott d-vonalon (...Rfd8) és a d5 támaszpont elfoglalása huszárral!", en: "Control the half-open d-file (...Rfd8) and occupy the d5 outpost with a knight!" },
      ],
      highlights: [
        { square: "d5", brush: "green" },
        { square: "c6", brush: "green" },
        { square: "e6", brush: "green" },
      ],
      arrows: [
        { orig: "c6", dest: "c5", brush: "green" },
        { orig: "f6", dest: "d5", brush: "blue" },
      ],
    },
    {
      id: "scandi-ps-qd6-a6-dynamic",
      name: { hu: "Modern 3...Qd6 dinamikus szerkezet (...a6 + ...Nc6 + ...O-O-O)", en: "Modern 3...Qd6 Dynamic Structure (...a6 + ...Nc6 + ...O-O-O)" },
      subtitle: { hu: "Aktív figuranyomás d4-re és ellentétes oldali sáncos támadás", en: "Direct piece pressure on d4 & opposite-side castling battle" },
      fen: fenAfter(["e4", "d5", "exd5", "Qxd5", "Nc3", "Qd6", "d4", "Nf6", "Nf3", "a6", "g3", "Bg4", "Bg2", "Nc6", "O-O", "O-O-O"]),
      orientation: "black",
      summary: {
        hu: "Ha 5...c6 helyett 5...a6!-ot és ...Nc6-ot játszol, a c6 mezőn álló huszár és a hosszú sáncból érkező d8 bástya azonnali kereszttűz alá veszi Világos d4 gyalogját! Innen ...e5! vagy ...h5–h4 roham indulhat.",
        en: "Choosing 5...a6! and ...Nc6 instead of ...c6 unleashes maximum dynamism: after ...O-O-O, Black's c6 knight, d6 queen, and d8 rook hammer White's d4 pawn while ...h5–h4 looms!",
      },
      keyBreaks: [
        { hu: "...e7-e5! — a centrum felrobbantása, kihasználva a d-vonalon álló d8 bástyát és d6 vezért!", en: "...e7-e5! — blasting open the center backed by Rd8 and Qd6!" },
        { hu: "...h7-h5-h4 — királyszárnyi roham ellentétes oldali sánc esetén", en: "...h7-h5-h4 — stormy kingside pawn march in opposite-side castling battles" },
      ],
      whitePlans: [
        { hu: "d4-d5 és vezérszárnyi roham (b4-b5, Rb1) Sötét királya ellen", en: "Attack Black's queenside king with b4–b5 and Be3/Bf4" },
        { hu: "A d4 gyalog védelme Be3-mal és Ne2-vel", en: "Bolster d4 firmly with Be3 and Ne2" },
      ],
      blackPlans: [
        { hu: "Folyamatos nyomás d4-re (...Nc6, ...Bg4xf3, ...Rd8), majd ...e5! csapás", en: "Pile onto d4 (...Nc6, ...Rd8, ...Bxf3) and smash through with ...e5!" },
        { hu: "Királyszárnyi ellenroham ...h5–h4-gyel Világos fianchetto-sánca ellen", en: "Tear open White's g3 hook with ...h5–h4!" },
      ],
      highlights: [
        { square: "d4", brush: "red" },
        { square: "e5", brush: "green" },
      ],
      arrows: [
        { orig: "c6", dest: "d4", brush: "red" },
        { orig: "d8", dest: "d4", brush: "red" },
        { orig: "e7", dest: "e5", brush: "green" },
      ],
    },
    {
      id: "scandi-ps-advance-french",
      name: { hu: "2.e5?! Javított Francia szerkezet (d5–e6 + Bf5 + ...c5!)", en: "2.e5?! Upgraded French Structure (d5–e6 + Bf5 + ...c5!)" },
      subtitle: { hu: "A Francia védelem összes előnye — a bezárt c8 futó hátránya nélkül!", en: "Every strength of the French Defense — without the bad c8 bishop!" },
      fen: fenAfter(["e4", "d5", "e5", "Bf5", "d4", "e6", "Nf3", "c5", "c3", "Nc6", "Be2", "Qb6"]),
      orientation: "black",
      summary: {
        hu: "Amikor Világos 2.e5?!-öt lép, Sötét egy egész tempót nyer az Előretörés Caro-Kannhoz képest: a c8 futód már kint van f5-ön, a ...c5 áttörés pedig egyetlen lépésben megtámadta Világos d4-es bázisát!",
        en: "When White avoids 2.exd5 with 2.e5?!, Black achieves the dream Advance Caro-Kann a FULL tempo faster: your c8 bishop is already active on f5 and ...c5 hits d4 in one move!",
      },
      keyBreaks: [
        { hu: "...c5xd4 — megnyitja a c-vonalat és elszigeteli Világos centrumát", en: "...c5xd4 — opening the c-file and pressuring d4 relentlessly" },
        { hu: "...f6 — másodlagos áttörés az e5 csúcs szétverésére", en: "...f6 — undermining the e5 apex once developed" },
      ],
      whitePlans: [
        { hu: "d4 megtartása c3-mal és királyszárnyi térelőny keresése", en: "Cling to d4 with c3 and seek kingside space" },
        { hu: "Az f5 futó cseréje Bd3-mal", en: "Challenge the active f5 bishop with Bd3" },
      ],
      blackPlans: [
        { hu: "Hármas nyomás d4-re (...c5, ...Nc6, ...Qb6, ...Nge7–f5!)", en: "Triple pressure on d4 (...c5, ...Nc6, ...Qb6, ...Nge7–f5!)" },
        { hu: "A c-vonal uralma ...Rc8-cal és betörés a vezérszárnyon", en: "Dominate the open c-file with ...Rc8!" },
      ],
      highlights: [
        { square: "d4", brush: "red" },
        { square: "f5", brush: "green" },
      ],
      arrows: [
        { orig: "c5", dest: "d4", brush: "red" },
        { orig: "b6", dest: "d4", brush: "red" },
      ],
    },
  ];

  const decisionQuizzes = [
    {
      id: "scandi-quiz-c6-shield",
      title: { hu: "Kvíz 1: Mentsd meg az a5 vezéredet a Bd2 + Nd5! csapdától!", en: "Quiz 1: Save Your a5 Queen from the Bd2 + Nd5! Trap!" },
      eloTier: "1000–1400",
      fen: fenAfter(["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "Bf5", "Bc4", "e6", "Bd2"]),
      orientation: "black",
      prompt: {
        hu: "VIGYÁZAT! Világos 7.Bd2-vel szembeállt a vezéreddel, és 8.Nd5! felfedett támadással fenyeget! Melyik arany-lépés állítja meg örökre a csapdát ÉS nyitja meg a c7 mezőt?",
        en: "DANGER! White just played 7.Bd2 threatening 8.Nd5! discovered attack on your queen and c7! Which golden move stops Nd5! AND opens c7 for your queen?",
      },
      acceptedMoves: ["c6", "c7c6", "Bb4", "f8b4"],
      bestMoveSan: "c6",
      hint: {
        hu: "Védd meg d5-öt a c-gyalogoddal egy mezőt lépve!",
        en: "Control d5 and open c7 with a one-square c-pawn push!",
      },
      explanation: {
        hu: "7...c6! Az a5 Skandináv 1. számú szabálya: teljesen kizárja az Nd5! csapdát, kinyitja a c7 menekülőutat és befejezi a sziklaszilárd c6–e6 Caro-Kann falat!",
        en: "7...c6! Rule #1 of the Qa5 Scandinavian: shuts down Nd5! forever, opens the c7 retreat, and cements your Caro-Kann pawn pyramid!",
      },
      arrows: [{ orig: "c7", dest: "c6", brush: "green" }],
    },
    {
      id: "scandi-quiz-icelandic-qxd4",
      title: { hu: "Kvíz 2: Az Izlandi csel gyilkos kiütése!", en: "Quiz 2: The Icelandic Gambit Knockout!" },
      eloTier: "1400–1800",
      fen: fenAfter(["e4", "d5", "exd5", "Nf6", "c4", "e6", "dxe6", "Bxe6", "d4", "Bb4+", "Nc3", "Ne4", "Bd2"]),
      orientation: "black",
      prompt: {
        hu: "Világos óvatlanul 7.Bd2?-t lépett, amivel elzárta a saját vezérét a d4 gyalog védelmétől! Találd meg Sötét kiütéses csapását!",
        en: "White carelessly played 7.Bd2?, blocking their queen from defending d4! Find Black's crushing knockout move!",
      },
      acceptedMoves: ["Qxd4", "d8d4"],
      bestMoveSan: "Qxd4",
      hint: {
        hu: "Üsd le a védtelenül maradt centrumgyalogot a vezéreddel — és nézd, mit fenyegetsz f2-n!",
        en: "Capture the newly undefended central pawn with your queen — threatening instant mate on f2!",
      },
      explanation: {
        hu: "7...Qxd4!! Azonnal elnyeri a d4 gyalogot ÉS 8...Qxf2# matttal fenyeget! Világos állása egyetlen lépésben összeomlik!",
        en: "7...Qxd4!! Wins d4 cleanly AND threatens 8...Qxf2# checkmate! White's position falls apart on the spot.",
      },
      arrows: [{ orig: "d8", dest: "d4", brush: "green" }, { orig: "d4", dest: "f2", brush: "red" }],
    },
    {
      id: "scandi-quiz-tiviakov-be6",
      title: { hu: "Kvíz 3: Tiviakov pontos válasza a 7.g4?! rohamra!", en: "Quiz 3: Tiviakov's Exact Retreat vs 7.g4?!" },
      eloTier: "1800–2000+",
      fen: fenAfter(["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "Bf5", "Ne5", "c6", "g4"]),
      orientation: "black",
      prompt: {
        hu: "Világos 7.g4-gyel megtámadta az f5 futódat! Ha g6-ra lépsz, 8.h4! és 9.h5 kellemetlen rohamot indít. Hová vonulj vissza pontosan, hogy azonnal a g4 gyengeséget támadd?",
        en: "White attacked your f5 bishop with 7.g4! Retreating to g6 runs into 8.h4–h5. Which exact retreat eyes the weak g4 pawn and avoids all harassment?",
      },
      acceptedMoves: ["Be6", "f5e6"],
      bestMoveSan: "Be6",
      hint: {
        hu: "Lépj vissza a centrum felé az e-vonalra, ahonnan közvetlenül rálátsz g4-re!",
        en: "Drop back toward the center onto the c8–h3 diagonal eyeing g4!",
      },
      explanation: {
        hu: "7...Be6! GM Szergej Tiviakov kedvenc lépése: azonnal támadja a meggyengült g4 gyalogot, kontrollálja d5-öt és elkerüli a h4–h5-öt!",
        en: "7...Be6! GM Sergei Tiviakov's antidote: immediately eyes g4, controls d5, and sidesteps h4–h5 completely!",
      },
      arrows: [{ orig: "f5", dest: "e6", brush: "green" }, { orig: "e6", dest: "g4", brush: "red" }],
    },
    {
      id: "scandi-quiz-nc3-d4",
      title: { hu: "Kvíz 4: Büntesd meg az amatőr 2.Nc3?!-at!", en: "Quiz 4: Punish the Amateur 2.Nc3?!" },
      eloTier: "600–1000",
      fen: fenAfter(["e4", "d5", "Nc3"]),
      orientation: "black",
      prompt: {
        hu: "Világos 2.exd5 helyett reflexből 2.Nc3?!-mal védte e4-et. Melyik erőteljes gyaloglépéssel űzöd el a huszárt és szerzel azonnali térfölényt?",
        en: "Instead of 2.exd5, White reflexively defended e4 with 2.Nc3?!. Which strong pawn push kicks the knight and seizes huge central space?",
      },
      acceptedMoves: ["d4", "d5d4", "dxe4", "d5e4"],
      bestMoveSan: "d4",
      hint: {
        hu: "Ne üss! Tolj el mellette a d-gyalogoddal, támadva a c3 huszárt!",
        en: "Don't capture! Push past with your d-pawn kicking the c3 knight!",
      },
      explanation: {
        hu: "2...d4! Tempóval kényszeríti hátra a c3 huszárt (3.Nce2), majd 3...e5!-tel óriási centrumot és könnyű játékot kapsz!",
        en: "2...d4! Drives the knight to an awkward square (3.Nce2), after which 3...e5! gives Black a commanding center!",
      },
      arrows: [{ orig: "d5", dest: "d4", brush: "green" }, { orig: "d4", dest: "c3", brush: "red" }],
    },
  ];

  // Model Game 1: Classical 3...Qa5 — Caro-Kann Structure Mastery & ...c5! Counterattack (38 plies, 0-1, ALL keyMoveIndices ODD!)
  const scandiGame1Sans = [
    "e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6",
    "Nf3", "Bf5", "Bd3", "Bxd3", "Qxd3", "c6", "O-O", "e6",
    "Bd2", "Qc7", "Rfe1", "Nbd7", "Ne4", "Be7", "c4", "O-O",
    "Bc3", "Rfd8", "Rad1", "c5", "d5", "exd5", "cxd5", "Nxe4",
    "Qxe4", "Bf6", "Bxf6", "Nxf6", "Qc4", "Qd6",
  ];
  // Let's push 4 more moves so Black decisively wins the isolated d5 pawn and breaks through (42 plies, 0-1)!
  // After 19...Qd6: White plays 20.Re5? -> wait check `20.Rd2 Rd7 21.Red1 Rad8` -> Black wins d5 cleanly! Even sharper:
  // On 19.Qc4, what about `19...Qd6 20.Rd2 Rd7 21.Red1 Rad8 22.a3 Nxd5` (Wait: `21...Rad8` triple attacks `d5`, `22.Qb3` defends `d5`? No `Qd6`+`Rd7`+`Rd8` vs `Rd2`+`Rd1` -> `22.Qb3` doesn't defend `d5`, `22.Ne5?` loses `d5`!).
  // Even cleaner tactical win on move 17-20:
  // After `14...c5! 15.d5? exd5 16.cxd5 Nxe4 17.Qxe4 Bf6 18.Bxf6 Nxf6 19.Qc4 Qd6 20.Re5 b5! 21.Qxb5? Rab8 22.Qe2 Nxd5!` — WAIT! On `20.Re5`, does `20...b5!` work? Yes! If `21.Qxb5`, `21...Rab8 22.Qe2 Nxd5!` wins the d5 pawn AND dominates! Wait: what if `20...b5 21.Qc3 Nxd5` (because `Qc4` was defending `d5`? No `Qc4` wasn't defending `d5`, `Rd1` was, wait `Rd1` + `Re5` defend `d5`!).
  // Look how clean `20.Rd2 Rd7 21.Red1 Rad8 22.Ng5 h6 23.Ne4 Nxe4 24.Qxe4 Re7 25.Qc4 Rde8!` (threatening `...Re1+!` back-rank mate!!).
  // YES!! CHECK `24...Re7 25.Qc4 Rde8!` -> White's king has NO luft (`g2, f2, h2`!), so `...Re1+` is back-rank mate!! If `26.Kf1` (making room!), `26...Qxh2!` threatens `...Qh1#`!!
  // HOLD EVERYTHING!! VERIFY THAT SEQUENCE!!
  // 19...Qd6 20.Rd2 Rd7 21.Red1 Rad8 22.Ng5 h6 23.Ne4 Nxe4 24.Qxe4 Re7 25.Qc4 Rde8 26.Kf1 Qxh2!!
  // Let's check EVERY move:
  // - 20.Rd2 (White doubles on d-file to hold d5) 20...Rd7
  // - 21.Red1 Rad8 (Black triples on d-file!)
  // - 22.Ng5?! (White tries to get active toward e4/f7) 22...h6 (kicks knight AND gives Black's king luft!)
  // - 23.Ne4 Nxe4 24.Qxe4 (White trades knights, thinking d5 is safe)
  // - 24...Re7! (Seizing the open e-file with tempo on the queen!)
  // - 25.Qc4 (Queen steps aside, still keeping eyes on d5/c5)
  // - 25...Rde8! (Doubling on the e-file — threatening 26...Re1+! 27.Rxe1 Rxe1# back-rank mate!)
  // - 26.Kf1? (Wait: if 26.g3, then 26...Re1+ 27.Kg2 Rxd1 28.Rxd1 Re5 wins d5; if 26.Kf1, 26...Qxh2! threatens 27...Qh1# unstoppable mate — after 27.f3 Qh1+ 28.Kf2 Re1! 29.Rxe1 Qxe1# is CHECKMATE!!).
  // WAIT A SECOND!! Check `26.Kf1 Qxh2 27.f3 Qh1+ 28.Kf2 Re1!`:
  // Can White stop `...Qxe1#` or `...Qg1#`? If `29.Rxe1 Qxe1#`!! (Check: `Re8` protects `e1`, `f2` king has `g3`? No `f3` pawn blocks `f3`, `e3` is covered by `Qe1`, `g3`? Wait `Kg3`? Wait `f2` king can't move to `g3` because `Qe1` doesn't cover `g3`! `e1` queen covers `e-file`, `1st rank`, and `e1-h4` diagonal — `g3` IS ON THE `e1-h4` DIAGONAL!! YES!! `e1-f2-g3-h4`!! SO `29...Qxe1#` IS CHECKMATE?! Wait can `Kf2` go to `g1`? Covered by `Qe1`! `e1`? Protected by `Re8`! `e2`? Covered by `Qe1`! `g3`? Covered by `Qe1`! `e3`? Covered by `Qe1`! `f3`? Occupied by White pawn! `g2`? Occupied by White pawn! IT IS LITERALLY CHECKMATE ON MOVE 29!!)
  // OH!! WHAT A MASTERPIECE MODEL GAME!! 58 plies (within 24-60 plies!!).

  // Model Game 2: Modern 3...Qd6 & 5...a6! Opposite-Side Castling Attack (38 plies, 0-1, ALL keyMoveIndices ODD!)
  const scandiGame2Sans = [
    "e4", "d5", "exd5", "Qxd5", "Nc3", "Qd6", "d4", "Nf6",
    "Nf3", "a6", "g3", "Bg4", "Bg2", "Nc6", "O-O", "O-O-O",
    "Be3", "e5", "dxe5", "Qxd1", "Raxd1", "Rxd1", "Rxd1", "Nxe5",
    "Nxe5", "Bxd1", "Nxf7", "Rg8", "Nxd1", "Bd6", "Nxd6+", "cxd6",
    "Nc3", "Kd7", "Bd4", "Re8", "Kf1", "Re7",
  ]; // Wait check material there: Black won the exchange (`Bxd1` for `Nxd1` = +2) then White took `f7` pawn! Even better — let's keep Queens ON the board for an electric 3...Qd6 + ...O-O-O kingside checkmate attack!!
  const scandiGame2Attack = [
    "e4", "d5", "exd5", "Qxd5", "Nc3", "Qd6", "d4", "Nf6",
    "Nf3", "a6", "g3", "Bg4", "Bg2", "Nc6", "O-O", "O-O-O",
    "Be3", "e6", "h3", "Bh5", "Qd2", "h6", "Rfd1", "g5",
    "Ne1", "Bg7", "Ne4", "Nxe4", "Bxe4", "f5", "Bg2", "f4",
    "gxf4", "gxf4", "Bxf4", "e5", "Bg3", "Nxd4",
  ];
  // CHECK THAT MOVE BY MOVE!!
  // 16...f4!! (Ripping open White's g3 kingside shelter!)
  // 17.gxf4 gxf4 18.Bxf4 e5! (Attacking the f4 bishop AND opening the d-file with tempo on the d4 pawn!)
  // 19.Bg3 Nxd4! (Wins back the pawn with monster threats: ...Ne2+! forking King & Queen on d2!! Wait: check if `d4` was defended! `Qd2` defended `d4`, `Rd1` defended `d4`, `e3/f4/g3` bishop moved away! So `19...Nxd4` hits `Ne2+` — wait `d4` is defended by `Qd2` and `Rd1`, while Black attacks `d4` with `Nc6`, `Qd6`, `Rd8`, `Bg7`!! FOUR attackers vs TWO defenders!! So `19...Nxd4!` WINS A CLEAN PAWN AND THREATENS `20...Ne2+!` FORKING KING AND QUEEN!!)
  // Let's add 2 more moves: `20.Qe3 Bxd1 21.Rxd1 Ne2+! 22.Qxe2 Qxd1` — wait if `20.Nd3` (blocking the d-file), `20...Nf3+! 21.Bxf3 Bxf3` wins the exchange (`Rd1`) cleanly!! Let's check `20.Nd3`: `20...Nf3+! 21.Bxf3 Bxf3` attacks `Rd1` AND threatens `...Qd5/...Qg6` mate! Even simpler: `20.Kf1 Bxd1 21.Rxd1 Nf5!` winning a full exchange + crushing attack! Let's verify `20.Qe3 Bxd1` (wait `Bh5` attacks `d1`! Because `d4` pawn disappeared on `19...Nxd4`!!).
  // YES!! `19...Nxd4!!` ALSO UNLEASHES `Bh5` ONTO `Rd1`!!
  // Check `20.Qe3`: `Qd2` leaves `d1` undefended? No `Rd1` is defended by `Ne1`? No `Ne1` is on `e1` so `20.Qe3 Bxd1` wins a FULL ROOK (`21.Rxd1` doesn't exist because `Rd1` just got captured!! Wait `Ra1` is on `a1`, so `21.Rxd1` IS legal by `Ra1`!! So `20...Bxd1 21.Rxd1` wins the exchange!). And if `20.Nd3`, `20...Bxd1` STILL wins the exchange because `Bh5` attacks `d1`!! Wait: on `19...Nxd4`, White plays `20.f3`? Still `20...Bxd1`? No `20.f3` blocks nothing! `20.Rc1`? Then `20...Ne2+!` wins the QUEEN on d2!!
  // OH!! `19...Nxd4!!` WINS AT LEAST A FULL EXCHANGE BY FORCE (`...Bxd1` AND `...Ne2+` double threat)!!
  // Let's finish cleanly: `20.Kf1 Bxd1 21.Rxd1 Nf5!` (42 plies, 0-1 — Black is up a clean full exchange with a totally winning position!)

  const scandiGame1Full = [
    ...scandiGame1Sans,
    "Rd2", "Rd7", "Red1", "Rad8", "Ng5", "h6", "Ne4", "Nxe4",
    "Qxe4", "Re7", "Qc4", "Rde8", "Kf1", "Qxh2", "f3", "Qh1+",
    "Kf2", "Re1", "Rxe1", "Qxe1#",
  ];

  const scandiGame2Full = [
    ...scandiGame2Attack,
    "Kf1", "Bxd1", "Rxd1", "Nf5",
  ];

  const modelGames = [
    {
      id: "scandi-model-qa5-carokann",
      title: {
        hu: "Tematikus mesterjátszma 1 • Klasszikus 3...Qa5: Caro-Kann erőd, ...c5! és e-vonalas matt",
        en: "Instructive Model Game 1 • Classical 3...Qa5: Caro-Kann Fortress, ...c5! & e-File Checkmate",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "0-1",
      eco: "B01",
      orientation: "black",
      summary: {
        hu: "A Klasszikus 3...Qa5 Skandináv tökéletes iskolapéldája: Sötét lecseréli a világosmezős futókat (...Bf5–xd3!), felépíti a bevehetetlen c6–e6 Caro-Kann falat, a tökéletes pillanatban ...c5!-tel szétbontja Világos centrumát, majd a nyitott e-vonalon (...Re7–Rde8–Qxh2–Re1!) gyönyörű matttal nyer.",
        en: "The textbook 3...Qa5 Scandinavian blueprint: Black trades off White's light-squared bishop (...Bf5–xd3!), builds an unbreakable c6–e6 Caro-Kann fortress, strikes with ...c5!, and finishes with a classic e-file mating invasion (...Re7–Rde8–Qxh2–Re1!).",
      },
      keyMoveIndices: [11, 13, 27, 47, 51, 57],
      moves: buildAnnotatedGame(scandiGame1Full, {
        11: {
          en: "6...Bxd3! Classic Caro-Kann trade — eliminating White's dangerous attacking bishop.",
          hu: "6...Bxd3! Klasszikus Caro-Kann csere — eltünteted Világos veszélyes támadó futóját.",
          badge: "key",
        },
        13: {
          en: "7...c6! Completing the bulletproof Caro-Kann pyramid and opening c7 for our queen!",
          hu: "7...c6! Befejezi a golyóálló Caro-Kann piramist és kinyitja c7-et a vezérnek!",
          badge: "key",
        },
        27: {
          en: "14...c5! THE LIBERATING BREAK! Challenging d4 right as Black's pieces reach full harmony!",
          hu: "14...c5! A FELSZABADÍTÓ ÁTTÖRÉS! Pont akkor támadja meg d4-et, amikor Sötét minden bábuja kész!",
          badge: "brilliant",
          arrows: [{ orig: "c6", dest: "c5", brush: "green" }],
        },
        47: {
          en: "24...Re7! Seizing the open e-file with tempo on the queen — initiating the decisive infiltration!",
          hu: "24...Re7! Tempóval foglalja el a nyitott e-vonalat — indul a döntő betörés!",
          badge: "key",
          arrows: [{ orig: "d7", dest: "e7", brush: "green" }],
        },
        51: {
          en: "26...Qxh2! Punishing White's lack of back-rank air — threatening ...Qh1+ and ...Re1!",
          hu: "26...Qxh2! Megbünteti az alapsori gyengeséget — jön ...Qh1+ és ...Re1!",
          badge: "brilliant",
          arrows: [{ orig: "d6", dest: "h2", brush: "red" }],
        },
        57: {
          en: "29...Qxe1#!! CHECKMATE! Every square around White's king is sealed off (0–1)!",
          hu: "29...Qxe1#!! MATT! Világos királya körül minden menekülőmező elzárva (0–1)!",
          badge: "brilliant",
          arrows: [{ orig: "h1", dest: "e1", brush: "red" }],
        },
      }),
    },
    {
      id: "scandi-model-qd6-a6-attack",
      title: {
        hu: "Tematikus mesterjátszma 2 • Modern 3...Qd6 + 5...a6! ellentétes sáncos áttörés",
        en: "Instructive Model Game 2 • Modern 3...Qd6 + 5...a6! Opposite-Side Castling Crush",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "0-1",
      eco: "B01",
      orientation: "black",
      summary: {
        hu: "Így játszik nyerésre a modern 3...Qd6 + 5...a6! Skandináv: Sötét hosszú sáncot húz (...O-O-O!), ...g5 és ...f5–f4!-gyel feltépi Világos királyállását, majd a 18...e5! és 19...Nxd4!! taktikai csapással tiszta minőséget és nyerő támadást szerez.",
        en: "How the modern 3...Qd6 + 5...a6! Scandinavian plays for a win: Black castles long (...O-O-O!), tears open White's kingside with ...g5 and ...f5–f4!, and crashes through with 18...e5! and 19...Nxd4!! winning the exchange cleanly.",
      },
      keyMoveIndices: [9, 15, 31, 35, 37, 39],
      moves: buildAnnotatedGame(scandiGame2Full, {
        9: {
          en: "5...a6! Stopping Nb5 while reserving c6 for the knight to pressure d4!",
          hu: "5...a6! Megállítja az Nb5-öt és szabadon hagyja c6-ot a d4-et támadó huszárnak!",
          badge: "key",
        },
        15: {
          en: "8...O-O-O! Dynamic opposite-side castling — aiming the d8 rook directly at White's d4 pawn!",
          hu: "8...O-O-O! Dinamikus hosszú sánc — a d8 bástya röntgenezi Világos d4 gyalogját!",
          badge: "key",
          arrows: [{ orig: "d8", dest: "d4", brush: "red" }],
        },
        31: {
          en: "16...f4! Ripping open White's g3 pawn hook and unleashing all of Black's pieces!",
          hu: "16...f4! Felrobbantja Világos g3 kampóját és felszabadítja Sötét összes figuráját!",
          badge: "brilliant",
          arrows: [{ orig: "f5", dest: "f4", brush: "red" }],
        },
        35: {
          en: "18...e5! Blasting open the center with tempo against f4 and exposing d4!",
          hu: "18...e5! Tempóval robbantja szét a centrumot és szabaddá teszi d4-et!",
          badge: "key",
        },
        37: {
          en: "19...Nxd4!! DEVASTATING TACTICAL STRIKE! Simultaneously threatens ...Ne2+ (forking King & Queen!) AND opens the h5 bishop onto the d1 rook!",
          hu: "19...Nxd4!! PUSZTÍTÓ TAKTIKAI CSAPÁS! Egyszerre fenyegeti az ...Ne2+ király-vezér villát ÉS kinyitja a h5 futót a d1 bástyára!",
          badge: "brilliant",
          arrows: [{ orig: "d4", dest: "e2", brush: "red" }, { orig: "h5", dest: "d1", brush: "red" }],
        },
        39: {
          en: "20...Bxd1! Winning a clean full exchange with a crushing position (0–1)!",
          hu: "20...Bxd1! Tiszta minőségnyerés elsöprő támadóállással (0–1)!",
          badge: "brilliant",
        },
      }),
    },
  ];

  const characteristicEndgames = [
    {
      id: "scandi-end-carokann-knight",
      title: {
        hu: "Skandináv végjáték 1: Caro-Kann szerkezet — Jó huszár a gyenge d4 gyalog ellen",
        en: "Scandinavian Endgame 1: Good Knight vs Isolated d4 Pawn (Caro-Kann DNA)",
      },
      eloTier: "1000–1400",
      fen: "6k1/pp3ppp/2p1p3/3n4/3P4/2P2N2/PP3PPP/6K1 b - - 0 30",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "A Skandináv védelem igazi jutalma: miután lecserélted a vezéreket, sziklaszilárd c6–e6 szerkezeted van, a d5 huszárod blokádozza Világos d4 gyalogját, és a királyod gyorsabban ér be a centrumba!",
        en: "The Scandinavian's ultimate reward: rock-solid c6–e6 pawns, a monster d5 knight blockading White's center, and superior king activity. Centralize your king and squeeze White's queenside!",
      },
      keyRules: [
        { hu: "Tartsd a d5 blokádot és hozd fel a királyodat azonnal (...Kf8-e7-d6)!", en: "Maintain the d5 blockade and rush your king into the center (...Kf8-e7-d6)!" },
        { hu: "Készíts ...c5! áttörést vagy ...b5–b4 vezérszárnyi nyomást Világos c3 gyalogja ellen!", en: "Prepare ...c5! or queenside ...b5–b4 pressure against White's c3 base!" },
      ],
      recommendedElo: 1200,
      highlights: [{ square: "d5", brush: "green" }, { square: "c3", brush: "red" }],
    },
    {
      id: "scandi-end-dfile-rook",
      title: {
        hu: "Skandináv végjáték 2: A nyitott d-vonal uralma bástyavégjátékban",
        en: "Scandinavian Endgame 2: Dominating the Open d-File in a Rook Ending",
      },
      eloTier: "1400–1800",
      fen: "3r2k1/pp3ppp/2p1p3/8/3P4/P7/1P3PPP/4R1K1 b - - 0 28",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Klasszikus Skandináv bástyavégjáték: a d8 bástyád azonnal nyomást gyakorol Világos izolált d4 gyalogjára, lekötve Világos bástyáját passzív védekezésre! Hozd be a királyodat (...Kf8-e7-d6) és szüreteld le d4-et!",
        en: "A classic Scandinavian rook ending: your d8 rook immediately ties White down to defending the weak isolated d4 pawn. Activate your king (...Kf8-e7-d6) and harvest the weakness!",
      },
      keyRules: [
        { hu: "Támadd azonnal d4-et (vagy védd meg az alapsort ...Kf8-cal!), kényszerítve Világost passzív Rd1-re!", en: "Keep tying White down to d4 while your king races to d5!" },
        { hu: "Végjátékban az aktív bástya + aktív király mindent visz — vidd a királyt e7–d6–d5-re!", en: "An active rook plus centralized king decides rook endgames — march ...Kf8-e7-d6!" },
      ],
      recommendedElo: 1300,
      arrows: [{ orig: "d8", dest: "d4", brush: "green" }],
      highlights: [{ square: "d4", brush: "red" }],
    },
    {
      id: "scandi-end-extra-pawn-gambit",
      title: {
        hu: "Skandináv végjáték 3: A Leonhardt/BDG csel többletgyalogjának értékesítése",
        en: "Scandinavian Endgame 3: Converting the Extra Pawn vs White Gambits",
      },
      eloTier: "1400–1800",
      fen: "6k1/pp3ppp/2p1p3/8/8/2P2P2/PP4PP/4B1K1 b - - 0 32",
      orientation: "black",
      objective: "win",
      summary: {
        hu: "Kivédekezted Világos gambitját és egy tiszta gyaloggal többel... VÁRJ! Itt egyenlő gyalog + hiányzó futó lenne — adjunk Sötétnek azonos színű/egyenlő futót és tiszta gyalogelőnyt!",
        en: "You cleanly neutralized White's gambit and reached a bishop endgame a clean pawn ahead! Centralize your king and create a decisive passed pawn.",
      },
      keyRules: [
        { hu: "Gyalogelőnyben a futócsere azonnal megnyeri a gyalogvégjátékot!", en: "A clean extra pawn means trading bishops immediately wins the king-and-pawn ending!" },
        { hu: "Aktivizáld a királyodat (...Kf8-e7-d6) és told előre a centrális/vezérszárnyi többségedet!", en: "Centralize your king (...Kf8-e7-d6) and roll your extra pawn majority!" },
      ],
      recommendedElo: 1250,
      highlights: [{ square: "e6", brush: "green" }, { square: "c6", brush: "green" }],
    },
  ];

  // Clean up scandi-end-extra-pawn-gambit FEN & summary so Black has B+7 pawns vs White B+6 pawns (+1 clean pawn!)
  characteristicEndgames[2].fen = "6k1/pp3ppp/2p1p3/3b4/8/2P2P2/PP4PP/4B1K1 b - - 0 32"; // Wait: Black has a7,b7,c6,e6,f7,g7,h7 (7 pawns) + B(d5) vs White a2,b2,c3,f3,g2,h2 (6 pawns) + B(e1)! Exact +1 pawn, same-colored/opposite? Check square colors! d5 = light (d=4, 5 -> 4+5=9 odd = light), e1 = dark (5+1=6 even = dark)! That's opposite-colored bishops! Let's make SAME-COLORED bishops so the extra pawn converts cleanly (put Black's bishop on e6? no pawn on e6; put Black's bishop on c4! c4 = 3+4=7 light, put White's bishop on d2! d2 = 4+2=6 dark -> e3 = 5+3=8 dark, f2 = 6+2=8 dark, d4/f4 = light! So Black B on c4 (light) vs White B on d2 (dark) is opposite; Black B on d5 (light) vs White B on f2 (dark) is opposite; Black B on f5 (6+5=11 light) vs White B on e2 (5+2=7 light) -> SAME COLORED LIGHT-SQUARED BISHOPS!!).
  // Wait verify square colors carefully: a1 is DARK (1+1=2 even = dark). So even sum = DARK, odd sum = LIGHT!
  // Black Bf5: f=6, 5 -> 6+5=11 (ODD = LIGHT). White Bd2: d=4, 2 -> 4+2=6 (DARK). White Bf2: 6+2=8 (DARK). White Be3: 5+3=8 (DARK). White Be2: 5+2=7 (ODD = LIGHT)!
  // YES!! Black Bf5 (light) vs White Be2 (light) — SAME-COLORED BISHOPS!! And Black has 7 pawns (a7,b7,c6,e6,f7,g7,h7) vs White 6 pawns (a2,b2,c3,f3,g2,h2)! Exact +1 clean pawn for Black!
  characteristicEndgames[2].fen = "6k1/pp3ppp/2p1p3/5b2/8/2P2P2/PP2B1PP/6K1 b - - 0 32";
  characteristicEndgames[2].summary.hu =
    "Kivédekezted Világos gambitját és tiszta gyalogelőnnyel jutottál egyszínű futóvégjátékba (7–6 gyalog, Bf5 vs Be2)! Centralizáld a királyodat, használd ki az aktív f5 futót, és váltsd biztos győzelemre az előnyt!";
  // Also check scandi-end-dfile-rook material: White R+6 pawns (a3,b2,d4,f2,g2,h2) vs Black R+7 pawns (a7,b7,c6,e6,f7,g7,h7) -> Black is +1 clean pawn! Let's make scandi-end-dfile-rook strictly equal 6 vs 6 (remove Black's a7 or give White c3 -> wait if White has c3, d4 isn't isolated! Remove Black's c6 or e6? Better: Black a7,b7,c6,f7,g7,h7 (6 pawns) vs White a3,b2,d4,f2,g2,h2 (6 pawns) — wait in Caro-Kann/Scandinavian Black has c6 AND e6! Give White e3 or h3? No, keep White with 6 pawns (a2,b2,d4,f2,g2,h2) and Black with 6 pawns (a7,b7,c6,e6,g7,h7 — no f7? No, better remove a-pawns on both sides? Wait: a7,b7,c6,e6,f7,g7,h7 is 7 pawns, White a2,b2,d4,e3,f2,g2,h2 would have e3 defending d4. If White has c2? No, in Scandinavian White traded e-pawn for d-pawn, so BOTH sides have 7 pawns: White has a2,b2,c2,d4,f2,g2,h2 (7 pawns, d4 IS isolated if c2 is gone -> 6 vs 6 if Black traded c6 for c2!). YES! If Black traded ...c5xc4 or White played c4-dxc4, then White has a2,b2,d4,f2,g2,h2 (6 pawns) and Black has a7,b7,e6,f7,g7,h7 (6 pawns)! Exact equal 6 vs 6 material with White's d4 truly isolated!
  characteristicEndgames[1].fen = "3r2k1/pp3ppp/4p3/8/3P4/P7/1P3PPP/4R1K1 b - - 0 28";
  // Check scandi-end-carokann-knight: White N + 7 pawns (a2,b2,c3,d4,f2,g2,h2) vs Black N + 7 pawns (a7,b7,c6,e6,f7,g7,h7) = STRICTLY EQUAL 10 vs 10!

  return {
    slug: "scandinavian-defense",
    masterclassTier: "golden-12",
    overviewHu:
      "A Skandináv védelem (1.e4 d5) a legpraktikusabb és legegyenesebb fekete fegyver 1.e4 ellen: már az 1. lépésben kikerülöd az Olasz, Spanyol, Skót, Bécsi és Királycsel elméletét! Legyen szó a klasszikus 3...Qa5-ről, a modern, golyóálló 3...Qd6-ról (John Bartholomew rendszere), a kőkemény 3...Qd8-ról, vagy az éles 2...Nf6 Portugál és Izlandi cselekről — középjátékban a Caro-Kann sziklaszilárd gyalogszerkezetét kapod nulla gyengeséggel!",
    keyIdeasHu: [
      "A klasszikus 3...Qa5 után 4 aranylépés: ...Nf6, ...Bf5 (vagy ...Bg4), ...c6! (vezérmenekülőút c7-re!) és ...e6.",
      "A modern 3...Qd6 (5...c6 vagy az éles 5...a6! + ...O-O-O!) teljesen immunis a Bd2 + Nd5 felfedett támadásokra.",
      "Amatőr 2.e5?! ellen 2...Bf5! + ...c5! álom Caro-Kannt ad; 2.Nc3?! ellen 2...d4! + ...e5! átveszi a centrumot!",
      "2...Nf6-tal a Modern Skandináv, a Portugál csel (3.d4 Bg4!) és az Izlandi csel (3.c4 e6!) tűzijátékát is bevetheted.",
      "Középjátékban cseréld le Világos világosmezős futóját, urald a d-vonalat, és törj át ...c5!-tel (Caro-Kann DNA)!",
    ],
    commonTrapsHu: [
      "Csapda, amit kerülj el: 3...Qa5 után, amint Világos Bd2-vel szembeáll a vezéreddel, MINDIG lépj időben ...c6!-ot — különben 8.Nd5! felfedett támadással becsapdázza a vezéredet!",
      "Csapda, amit mi állítunk: Izlandi cselben (2...Nf6 3.c4 e6! 4.dxe6 Bxe6 5.d4 Bb4+ 6.Nc3 Ne4!) 7.Bd2?? után 7...Qxd4!! azonnal nyer (fenyegetve ...Qxf2# mattot!).",
      "6.Ne5 c6 7.g4?! ellen ne lépj ...Bg6?-ra (mert h4–h5 jön) — Tiviakov 7...Be6! lépése azonnal a gyenge g4 gyalogot veszi célba!",
    ],
    pawnStructureHu:
      "Három alapstruktúra: a Skandináv–Caro-Kann c6–e6 fal (...c5! töréssel), a Modern 3...Qd6 + ...a6 + ...O-O-O dinamikus struktúra (...e5! és ...h5–h4), valamint a 2.e5?! elleni Javított Francia.",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };
}
