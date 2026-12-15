import { fenAfter, buildAnnotatedGame } from "./helpers.mjs";

export function buildNimzowitschLarsenGolden() {
  const lines = [
    // 1. 600-1000 vs 1...e5 2.Bb2 Bc5??
    {
      id: "nl-600-bc5",
      name: "vs 1...e5 2.Bb2 Bc5?? (Free e5 Pawn!)",
      nameHu: "1...e5 2.Bb2 Bc5?? (Ingyen e5 gyalog!) ellen",
      subtitle: "Punish the #1 600–1000 blunder when beginners forget e5 is hanging!",
      subtitleHu: "A 600–1000-es sáv leggyakoribb hibája: az ellenfél elfelejti megvédeni e5-öt!",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "Below 1000 Elo, opponents constantly ignore 2.Bb2 attacking e5 and develop ...Bc5?? or ...Nf6??. Snap up 3.Bxe5! immediately — you win a central pawn AND threaten Bxg7 hitting the h8 rook!",
      planSummaryHu: "1000 Élő alatt rengetegen nem veszik észre, hogy 2.Bb2 támadja e5-öt! Üsd le azonnal 3.Bxe5!-tel — ingyen centrumgyalogot nyersz ÉS máris Bxg7-tel fenyegeted a h8 bástyát!",
      moves: [
        { san: "b3", comment: "The Nimzowitsch–Larsen Attack! Prepare the legendary b2 sniper bishop.", commentHu: "Nimzowitsch–Larsen támadás! Előkészíted a legendás b2 lézerfutót.", badge: "key" },
        { san: "e5", comment: "Black's most frequent reply, grabbing central space.", commentHu: "Sötét leggyakoribb válasza, elfoglalva a centrumot." },
        { san: "Bb2", comment: "IMMEDIATE PRESSURE ON e5! Black MUST defend e5 right now!", commentHu: "AZONNALI NYOMÁS e5-RE! Sötétnek azonnal védenie kell az e5 gyalogot!", badge: "key", arrows: [{ orig: "b2", dest: "e5", brush: "red" }] },
        { san: "Bc5", comment: "HUGE AMATEUR BLUNDER! Black plays an Italian bishop on autopilot, hanging e5!", commentHu: "ÓRIÁSI AMATŐR HIBA! Sötét robotpilótán kihozza a futót és elnézi az e5 gyalogot!", badge: "mistake" },
        { san: "Bxe5", comment: "SNATCH THE FREE PAWN! And simultaneously attack g7 and the h8 rook!", commentHu: "VEDD LE AZ INGYEN GYALOGOT! Egyúttal máris támadod g7-et és a h8 bástyát!", badge: "key", arrows: [{ orig: "e5", dest: "g7", brush: "red" }] },
        { san: "Nf6", comment: "Black develops to guard g7.", commentHu: "Sötét a huszárral védi g7-et." },
        { san: "Nf3", comment: "Develop cleanly while stopping any ...Qh4 tricks.", commentHu: "Tiszta fejlesztés." },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "e3", comment: "Solidify, develop Be2, O-O, and d4! — an effortless extra-pawn victory!", commentHu: "Stabilizálj: Be2, O-O, d4! — könnyed gyalogelőnyös győzelem!" },
      ],
    },
    // 2. 600-1000 vs 1...e5 2.Bb2 d6?!
    {
      id: "nl-600-d6",
      name: "vs 1...e5 2.Bb2 d6 (Passive Defense)",
      nameHu: "1...e5 2.Bb2 d6 (Passzív védelem) ellen",
      subtitle: "Punish Black's passive pawn defense by seizing the center with e3 + d4!",
      subtitleHu: "Büntesd meg Sötét passzív védelmét e3 + d4! centrumfoglalással",
      difficulty: "Beginner",
      eloTier: "600–1000",
      chapterType: "response",
      planSummary: "When Black defends e5 passively with 2...d6 (blocking their f8 bishop!), seize space immediately with 3.e3, 4.d4!, and 5.Nf3! Your pieces flow into the center effortlessly.",
      planSummaryHu: "Ha Sötét passzívan 2...d6-tal védi e5-öt (bezárva a saját f8 futóját), azonnal támadd meg a centrumot 3.e3, 4.d4! és Nf3-mal!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "Attack e5.", commentHu: "Támadás e5 ellen." },
        { san: "d6", comment: "Passive Philidor-style defense that hems in Black's f8 bishop.", commentHu: "Passzív védelem, amely bezárja Sötét f8 futóját." },
        { san: "e3", comment: "Prepare d4! and Nf3.", commentHu: "Előkészíti a d4!-et és az Nf3-at." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "d4", comment: "STRIKE THE CENTER! Challenge e5 right away while Black's dark-squared bishop is stuck!", commentHu: "TÁMADD A CENTRUMOT! Azonnal megtámadod e5-öt, amíg Sötét futója bezárva áll!", badge: "key", arrows: [{ orig: "d4", dest: "e5", brush: "green" }] },
        { san: "exd4", comment: "Black gives up the center.", commentHu: "Sötét feladja a centrumot." },
        { san: "Qxd4", comment: "Active queen recapturing cleanly — next come Nc3, O-O-O, and a raging kingside attack!", commentHu: "Aktív vezér! Következik Nc3, Nf3, Bd3 vagy O-O-O erős kezdeményezéssel!", badge: "idea" },
      ],
    },
    // 3. 1000-1400 Classical Mainline vs 1...e5 (3.e3 & 4.Bb5!)
    {
      id: "nl-1000-e5-bb5",
      name: "Classical Mainline vs 1...e5 (2.Bb2 Nc6 3.e3 Nf6 4.Bb5!)",
      nameHu: "Klasszikus főváltozat 1...e5 ellen (2.Bb2 Nc6 3.e3 Nf6 4.Bb5!)",
      subtitle: "Nimzowitsch's trademark pin attacking the sole defender of e5!",
      subtitleHu: "Nimzowitsch védjegy-átkötése az e5 egyetlen védője ellen",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Meet 2...Nc6 with 3.e3 and 4.Bb5! pinning the knight that defends e5. Follow with Nf3, O-O, and d4 (or f4!), keeping Black's center under constant hypermodern crossfire!",
      planSummaryHu: "2...Nc6 ellen játssz 3.e3-at és 4.Bb5!-öt, átkötve az e5 egyetlen védőjét! Következik Nf3, O-O és d4/f4 — folyamatos hipermodern nyomás Sötét centrumára!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "Target e5.", commentHu: "Célkeresztben e5." },
        { san: "Nc6", comment: "Black's most natural and principled defense.", commentHu: "Sötét legtermészetesebb védelme." },
        { san: "e3", comment: "THE CLASSICAL LARSEN! Opens f1–b5 to attack the defender of e5!", commentHu: "A KLASSZIKUS LARSEN! Megnyitja az f1–b5 átlót az e5 védője ellen!", badge: "key" },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "Bb5", comment: "ATTACK THE DEFENDER! Threatens Bxc6 followed by Bxe5!", commentHu: "TÁMADD A VÉDŐT! Máris Bxc6 + Bxe5 gyalognyeréssel fenyegetsz!", badge: "key", arrows: [{ orig: "b5", dest: "c6", brush: "red" }, { orig: "b2", dest: "e5", brush: "green" }] },
        { san: "Bd6", comment: "Black defends e5 solidly (if 4...d6, 5.Ne2 + f4! or d4!).", commentHu: "Sötét a futóval védi e5-öt." },
        { san: "Na3", comment: "CLEVER LARSEN KNIGHT! Heads to c4 hitting the d6 bishop AND keeps the b2 diagonal wide open!", commentHu: "RAFINÁLT LARSEN-HUSZÁR! c4-re készül a d6 futó ellen, miközben nyitva hagyja a b2 átlót!", badge: "brilliant", arrows: [{ orig: "a3", dest: "c4", brush: "green" }] },
        { san: "O-O", comment: "Black castles.", commentHu: "Sötét sáncol." },
        { san: "Nc4", comment: "Trade off Black's defender of e5 and seize total strategic control!", commentHu: "Levadászod e5 védőjét és átveszed a teljes stratégiai uralmat!" },
      ],
    },
    // 4. 1000-1400 English-Larsen Hybrid (3.c4!)
    {
      id: "nl-1000-e5-c4",
      name: "English–Larsen Hybrid (1.b3 e5 2.Bb2 Nc6 3.c4!)",
      nameHu: "Angol–Larsen hibrid (1.b3 e5 2.Bb2 Nc6 3.c4!)",
      subtitle: "Hikaru Nakamura's super-solid positional clamp fighting for d5 and e5",
      subtitleHu: "Hikaru Nakamura szuper-stabil pozíciós rendszere d5 és e5 uralmára",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "3.c4! stops Black from ever building an easy ...d5 pawn center! Follow with e3, Nc3, a3, Nge2 (or Nf3), and d4! — a Reversed Sicilian with your b2 sniper already activated!",
      planSummaryHu: "A 3.c4! megakadályozza, hogy Sötét könnyedén ...d5 centrumot építsen! Jön e3, Nc3, Nf3, Be2, O-O és d4! — egy felturbózott Angol megnyitás aktív b2 lézerfutóval!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "c4", comment: "ENGLISH–LARSEN HYBRID! Clamps down on d5 before Black can play ...d5!", commentHu: "ANGOL–LARSEN HIBRID! Megakadályozza Sötét ...d5 centrumát!", badge: "key", arrows: [{ orig: "c4", dest: "d5", brush: "green" }] },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "e3", comment: "Solidify and prepare Be2/Nf3/d4!", commentHu: "Stabilizálj, készülj a d4-re!" },
        { san: "d5", comment: "Black breaks anyway.", commentHu: "Sötét megpróbálja áttörni a centrumot." },
        { san: "cxd5", comment: "Trade flank pawn for center pawn!", commentHu: "Szélgyalog csere centrumgyalogért!" },
        { san: "Nxd5", comment: "Black recaptures.", commentHu: "Sötét visszaüt." },
        { san: "a3", comment: "STOP ...Nb4! Now Qc2, Nf3, and Bb5/Be2 give White a Hedgehog with an EXTRA tempo!", commentHu: "STOP ...Nb4! Következik Qc2, Nf3 és Bb5 — egy többlettempós Sün-támadás Világossal!", badge: "idea" },
      ],
    },
    // 5. 1000-1400 vs 1...d5 Classical (2.Bb2 Nf6 3.e3)
    {
      id: "nl-1000-d5-e3",
      name: "vs 1...d5 Classical Setup (2.Bb2 Nf6 3.e3 + Nf3 + Bb5+)",
      nameHu: "1...d5 Klasszikus válasz ellen (2.Bb2 Nf6 3.e3 + Nf3)",
      subtitle: "Reversed Queen's Indian domination — total control of the e5 square!",
      subtitleHu: "Fordított Vezérindiai dominancia — az e5 mező teljes uralma",
      difficulty: "Beginner",
      eloTier: "1000–1400",
      chapterType: "mainline",
      planSummary: "Against 1...d5, play 2.Bb2 Nf6 3.e3 e6 4.Nf3 c5 5.Bb5+! (or 5.Be2 + O-O + Ne5 + f4!). You play a Queen's Indian Defense with an EXTRA tempo — rock solid and full of attacking punch!",
      planSummaryHu: "1...d5 ellen a 2.Bb2 Nf6 3.e3 felállás egy többlettempós Vezérindiai védelem! Elfoglalod az e5 mezőt, majd c4 vagy Ne5 + f4! elsöprő támadást indít.",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "d5", comment: "Black claims the center solidly.", commentHu: "Sötét szolidan foglalja el a centrumot." },
        { san: "Bb2", comment: "Seize the long diagonal and control e5.", commentHu: "Elfoglalod a nagy átlót és kontrollálod e5-öt." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "e3", comment: "Flexible classical setup.", commentHu: "Rugalmas klasszikus felállás." },
        { san: "e6", comment: "Black plays solidly.", commentHu: "Sötét szolidan folytatja." },
        { san: "Nf3", comment: "Lock down e5.", commentHu: "e5 lezárása." },
        { san: "c5", comment: "Black grabs space.", commentHu: "Sötét teret nyer." },
        { san: "Bb5+", comment: "ACTIVE CHECK! Disrupts Black's development and fights for e5!", commentHu: "AKTÍV SAKK! Megzavarja Sötét fejlődését és harcol az e5 mezőért!", badge: "key" },
        { san: "Bd7", comment: "Black blocks the check.", commentHu: "Sötét futóval lép közbe." },
        { san: "Qe2", comment: "Defend b5 cleanly — next come O-O, Ne5, and f4/d3! Effortless harmony!", commentHu: "Tisztán véded b5-öt — jön O-O, Ne5 és f4! Tökéletes harmónia!", badge: "idea" },
      ],
    },
    // 6. 1000-1400 vs 1...d5 Aggressive Larsen-Bird (3.f4!)
    {
      id: "nl-1000-d5-f4",
      name: "vs 1...d5 Aggressive Larsen–Bird (2.Bb2 Nf6 3.f4!)",
      nameHu: "1...d5 ellen Agresszív Larsen–Bird (2.Bb2 Nf6 3.f4!)",
      subtitle: "Combining b3 + Bb2 + f4! to launch a razor-sharp kingside mating attack",
      subtitleHu: "A b3 + Bb2 + f4! kombinálása borotvaéles királyszárnyi támadáshoz",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "response",
      planSummary: "Want instant kingside fireworks against 1...d5? Play 3.f4! You enter a super-clean Classical Bird without ever risking From's Gambit (1...e5 is already gone!) and follow with Nf3, e3, Bd3, O-O, Ne5!",
      planSummaryHu: "Azonnali tűzijátékot akarsz 1...d5 ellen? A 3.f4! egy tiszta Klasszikus Birdbe visz From-csel kockázata nélkül! Következik Nf3, e3, Bd3, O-O, Ne5!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nf6", comment: "2...Nf6.", commentHu: "2...Nf6." },
        { san: "f4", comment: "LARSEN–BIRD HYBRID! Ironclad clamp on e5 — AND you completely dodged From's Gambit!", commentHu: "LARSEN–BIRD HIBRID! Vaskapocs e5-ön — ÉS teljesen kikerülted a From-cselt!", badge: "key", arrows: [{ orig: "f4", dest: "e5", brush: "green" }, { orig: "b2", dest: "g7", brush: "red" }] },
        { san: "e6", comment: "Black builds solidly.", commentHu: "Sötét szolidan építkezik." },
        { san: "Nf3", comment: "Develop and guard h4.", commentHu: "Fejlődés és h4 védelme." },
        { san: "Be7", comment: "Black prepares castling.", commentHu: "Sötét sáncra készül." },
        { san: "e3", comment: "Open the f1 bishop.", commentHu: "Utat nyitsz az f1 futónak." },
        { san: "O-O", comment: "Black castles into the laser crosshairs.", commentHu: "Sötét a célkeresztedbe sáncol." },
        { san: "Bd3", comment: "Twin bishops aimed at h7 and g7 — follow with O-O, Ne5, and Rf3–h3!", commentHu: "Két lézerfutó h7 és g7 ellen — jön O-O, Ne5 és Rf3–h3!", badge: "idea" },
      ],
    },
    // 7. 1400-1800 Sharp 5.f4! vs 1...e5 2.Bb2 Nc6 3.e3 d5 4.Bb5 Bd6
    {
      id: "nl-1400-e5-f4",
      name: "Modern Razor 5.f4! Strike vs 1...e5 & ...d5",
      nameHu: "Modern 5.f4! csapás 1...e5 és ...d5 ellen",
      subtitle: "Richárd Rapport and Bent Larsen's explosive assault on e5 and g7!",
      subtitleHu: "Rapport Richárd és Bent Larsen robbanékony támadása e5 és g7 ellen",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "mainline",
      planSummary: "When Black grabs the full center (...e5 + ...d5 + ...Bd6), detonate their center immediately with 5.f4!! Attacking e5 while aiming Bxg7 at h8 forces Black into razor-sharp survival mode!",
      planSummaryHu: "Amikor Sötét elfoglalja a teljes centrumot (...e5 + ...d5 + ...Bd6), robbantsd szét azonnal 5.f4!!-gyel! Egyszerre támadod e5-öt és fenyegeted a Bxg7 bástyanyerést!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "d5", comment: "Black claims the full center.", commentHu: "Sötét elfoglalja a teljes centrumot." },
        { san: "Bb5", comment: "Pin c6 immediately!", commentHu: "Azonnal kösd át c6-ot!" },
        { san: "Bd6", comment: "Black defends e5 solidly.", commentHu: "Sötét d6-ról védi e5-öt." },
        { san: "f4", comment: "LARSEN–RAPPORT DYNAMITE!! Blows open the long diagonal! Remember: 5...exf4?? loses the h8 rook to 6.Bxg7!", commentHu: "LARSEN–RAPPORT DINAMIT!! Felrobbantja a nagy átlót! 5...exf4?? után 6.Bxg7! elviszi a h8 bástyát!", badge: "brilliant", arrows: [{ orig: "f4", dest: "e5", brush: "red" }, { orig: "b2", dest: "g7", brush: "red" }] },
        { san: "Qe7", comment: "Black defends e5 and g7 carefully.", commentHu: "Sötét óvatosan védi e5-öt és g7-et." },
        { san: "Nf3", comment: "Pile attacker #3 onto e5 — Black is forced to concede the center!", commentHu: "Megérkezik a 3. támadó is e5-re — Sötét kénytelen feladni a centrumot!", badge: "key", arrows: [{ orig: "f3", dest: "e5", brush: "green" }] },
      ],
    },
    // 8. 1400-1800 vs 1...c5 — Bxf6! Structural Wrecking Ball
    {
      id: "nl-1400-c5-bxf6",
      name: "vs 1...c5 — Wrecking Black's Structure with Bxf6!",
      nameHu: "1...c5 ellen — Sötét gyalogjainak szétverése Bxf6!-tal",
      subtitle: "How to punish ...Nf6 + ...g6 setups with instant kingside pawn damage",
      subtitleHu: "Hogyan büntesd a ...Nf6 + ...g6 felállást azonnali kettős f-gyaloggal",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "Against 1...c5 2.Bb2 Nf6 3.e3 g6?!, don't let Black fianchetto cleanly! Capture 4.Bxf6! exf6 — just like the Trompowsky, Black's g6 pawn now blocks their own bishop and leaves gaping dark-square holes!",
      planSummaryHu: "1...c5 2.Bb2 Nf6 3.e3 g6?! ellen NE engedd Sötétnek a kényelmes fianchettót! Üsd le 4.Bxf6! exf6-tal — akárcsak a Trompowskyban, Sötét szerkezete romokban marad!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "c5", comment: "Black avoids giving White an e5 target.", commentHu: "Sötét elkerüli, hogy e5-ön célpontot adjon." },
        { san: "Bb2", comment: "Control the long diagonal.", commentHu: "Nagy átló elfoglalása." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "e3", comment: "Flexible move inviting Black to commit.", commentHu: "Rugalmas lépés." },
        { san: "g6", comment: "Black aims to neutralize Bb2 with ...Bg7 — walking straight into a structural trap!", commentHu: "Sötét ...Bg7-tel semlegesítené b2-t — de belesétál a szerkezeti csapdába!" },
        { san: "Bxf6", comment: "STRUCTURAL WRECKING BALL! Doubles Black's f-pawns and turns their g7 bishop into a tall pawn!", commentHu: "SZERKEZETI BONTÓGOLYÓ! Megkettőzi Sötét f-gyalogjait és megbénítja a g7 futót!", badge: "brilliant", highlights: [{ square: "f6", brush: "red" }] },
        { san: "exf6", comment: "Forced recapture.", commentHu: "Kényszerű visszaütés." },
        { san: "c4", comment: "CLAMP DOWN ON d5! Follow with Nc3, g3, Bg2, Nge2, and d4 — White controls the d5 square forever!", commentHu: "ZÁRD LE d5-ÖT! Következik Nc3, g3, Bg2, Nge2 — a d5 mező örökre a tiéd!", badge: "key", highlights: [{ square: "d5", brush: "green" }] },
      ],
    },
    // 9. 1400-1800 vs 1...Nf6 — Fighting for the Center with e3 + c4 / f4
    {
      id: "nl-1400-nf6",
      name: "vs 1...Nf6 & 2...g6 (The Anti-Fianchetto c4 + Nc3 + Bxf6!)",
      nameHu: "1...Nf6 és 2...g6 ellen (Anti-fianchetto c4 + Bxf6!)",
      subtitle: "Punishing King's Indian autopilot against 1.b3",
      subtitleHu: "A robotpilóta Királyindiai megbüntetése 1.b3 ellen",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "response",
      planSummary: "King's Indian players love premoving 1...Nf6 and 2...g6 against 1.b3. Punish them on move 3 with 3.Bxf6! exf6 4.c4! Bg7 5.Nc3 O-O 6.g3 f5 7.Bg2! owning a rock-solid d5 grip!",
      planSummaryHu: "Királyindiai-játékosok rutinból 1...Nf6, 2...g6-ot lépnek 1.b3 ellen. Büntesd meg azonnal 3.Bxf6! exf6 4.c4!-gyel — g3 + Bg2 + Nc3 után örök előnyöd lesz a d5 mezőn!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "Nf6", comment: "Black develops flexibly.", commentHu: "Sötét rugalmasan fejlődik." },
        { san: "Bb2", comment: "Aim down the long diagonal.", commentHu: "Célba veszed az f6 huszárt." },
        { san: "g6", comment: "Autopilot King's Indian!", commentHu: "Robotpilóta Királyindiai!" },
        { san: "Bxf6", comment: "INSTANT DAMAGE! Shatters Black's kingside pawns before ...Bg7 even arrives!", commentHu: "AZONNALI KÁROKOZÁS! Szétveri Sötét gyalogjait még ...Bg7 előtt!", badge: "key" },
        { san: "exf6", comment: "Forced.", commentHu: "Kényszerű." },
        { san: "c4", comment: "Lock down the d5 outpost!", commentHu: "Elfoglalod a d5 kontrollját!" },
        { san: "Bg7", comment: "Black fianchettoes, staring into their own f6 pawn.", commentHu: "Sötét futója a saját f6 gyalogját bámulja." },
        { san: "Nc3", comment: "Next come g3, Bg2, e3, Nge2, and O-O — effortless long-term edge!", commentHu: "Jön g3, Bg2, e3, Nge2 és O-O — hosszú távú, kockázatmentes fölény!" },
      ],
    },
    // 10. 1800-2000+ Deep Theory: 4.Bb5 Bd6 5.f4 Qh4+ 6.g3 Qe7 7.Nf3!
    {
      id: "nl-1800-f4-qh4",
      name: "2000+ Sharp Theory: 5.f4! Qh4+ 6.g3 Qe7 7.Nf3!",
      nameHu: "2000+ éles elmélet: 5.f4! Qh4+ 6.g3 Qe7 7.Nf3!",
      subtitle: "Navigating Black's #1 GM counter-test with cold-blooded precision",
      subtitleHu: "Sötét 1. számú nagymesteri ellenjátékának kezelése jéghideg pontossággal",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "Strong players answer 5.f4! with 5...Qh4+! 6.g3 Qe7 trying to create dark-square weaknesses. Stay icy calm with 7.Nf3! (never 7.fxe5?!) — after 7...f6 8.Nc3 or 8.fxe5 fxe5 9.Bxc6+ bxc6 10.Nxe5! White dominates!",
      planSummaryHu: "Erős ellenfelek 5.f4!-re 5...Qh4+! 6.g3 Qe7-tel próbálnak sötétmezős lyukakat kelteni. Maradj jéghideg 7.Nf3!-mal! 7...f6 után 8.Nc3 vagy 8.fxe5 fxe5 9.Bxc6+ és 10.Nxe5! elsöprő támadást ad!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "d5", comment: "3...d5.", commentHu: "3...d5." },
        { san: "Bb5", comment: "4.Bb5.", commentHu: "4.Bb5." },
        { san: "Bd6", comment: "4...Bd6.", commentHu: "4...Bd6." },
        { san: "f4", comment: "5.f4! The razor-sharp main test.", commentHu: "5.f4! A borotvaéles főteszt." },
        { san: "Qh4+", comment: "Black's sharpest GM reply — provoking g3 before retreating!", commentHu: "Sötét legélesebb nagymesteri válasza: kiprovokálja a g3-at!" },
        { san: "g3", comment: "Kick the queen cleanly.", commentHu: "Elűzöd a vezért." },
        { san: "Qe7", comment: "Now Black guards e5 and g7 while setting a hidden trap on a1!", commentHu: "Sötét védi e5-öt és g7-et, miközben rejtett csapdát állít a1-re!" },
        { san: "Nf3", comment: "ONLY GOOD MOVE! Develops with tempo on e5 and dodges the 7.fxe5? Bxe5 8.Bxe5 Qxe5! fork!", commentHu: "AZ EGYETLEN JÓ LÉPÉS! Fejlődik tempóval e5-re, elkerülve a 7.fxe5? Bxe5 8.Bxe5 Qxe5! a1-villát!", badge: "brilliant" },
        { san: "f6", comment: "Black tries to hold the center together.", commentHu: "Sötét megpróbálja egyben tartani a centrumot." },
        { san: "Nc3", comment: "Attack d5 immediately! Next come fxe5 and Qe2 + O-O-O — explosive GM initiative!", commentHu: "Azonnal támadd d5-öt! Következik fxe5, Qe2 és O-O-O — robbanékony kezdeményezés!", badge: "key", arrows: [{ orig: "c3", dest: "d5", brush: "red" }] },
      ],
    },
    // 11. 1800-2000+ Deep Theory vs 1...d5 2.Bb2 c5 3.e3 Nc6 4.Bb5!
    {
      id: "nl-1800-d5-c5",
      name: "2000+ Reversed Nimzo-Indian (1.b3 d5 2.Bb2 c5 3.e3 Nc6 4.Bb5!)",
      nameHu: "2000+ Fordított Nimzoindiai (1.b3 d5 2.Bb2 c5 3.e3 Nc6 4.Bb5!)",
      subtitle: "Clamping down on Black's ...e5 ambitions with a Reversed Nimzo + extra tempo",
      subtitleHu: "Sötét ...e5 ambícióinak lefojtása többlettempós Fordított Nimzoindiaival",
      difficulty: "Advanced",
      eloTier: "1800–2000+",
      chapterType: "mainline",
      planSummary: "When Black responds actively with 1...d5 and 2...c5 + 3...Nc6 aiming for ...e5, pin immediately with 4.Bb5! You play a Nimzo-Indian Defense with White — doubling Black's pawns or taking over e5!",
      planSummaryHu: "Ha Sötét aktívan 1...d5, 2...c5 és 3...Nc6-tal ...e5-re készül, kösd át azonnal 4.Bb5!-tel! Világosként többlettempóval játszod a Nimzoindiai védelmet!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "d5", comment: "1...d5.", commentHu: "1...d5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "c5", comment: "Black claims maximum space.", commentHu: "Sötét maximális térelőnyt keres." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "Nc6", comment: "Black threatens ...e5!", commentHu: "Sötét ...e5-tel fenyeget!" },
        { san: "Bb5", comment: "REVERSED NIMZO-INDIAN! Pins c6 and slams the door on ...e5!", commentHu: "FORDÍTOTT NIMZOINDIAI! Átköti c6-ot és bezárja az ajtót ...e5 előtt!", badge: "key", arrows: [{ orig: "b5", dest: "e8", brush: "green" }] },
        { san: "Bd7", comment: "Black breaks the pin.", commentHu: "Sötét feloldja a kötést." },
        { san: "Nf3", comment: "Control e5 solidly.", commentHu: "Szilárd kontroll e5-ön." },
        { san: "Nf6", comment: "Black develops.", commentHu: "Sötét fejlődik." },
        { san: "O-O", comment: "Castle early.", commentHu: "Gyors sánc." },
        { san: "e6", comment: "Black accepts a modest center.", commentHu: "Sötét szerényebb centrumba kényszerül." },
        { san: "Bxc6", comment: "Trade cleanly and jump Ne5! + f4! — permanent dark-square control!", commentHu: "Tiszta csere, majd Ne5! és f4! — tartós uralom a sötét mezőkön!", badge: "idea" },
      ],
    },
    // 12. Trap We Set: The Iconic 5.f4! exf4? 6.Bxg7! Rook Trap
    {
      id: "nl-trap-set-bxg7",
      name: "Trap We Set: Winning the h8 Rook with 5.f4! exf4?? 6.Bxg7!",
      nameHu: "Csapda, amit mi állítunk: Bástyanyerés 5.f4! exf4?? 6.Bxg7!-tel!",
      subtitle: "The #1 Nimzowitsch–Larsen knockout that catches thousands of players",
      subtitleHu: "Az 1. számú Nimzowitsch–Larsen kiütés, amibe ezrek sétálnak bele",
      difficulty: "Intermediate",
      eloTier: "1000–1400",
      chapterType: "trap",
      planSummary: "After 1.b3 e5 2.Bb2 Nc6 3.e3 d5 4.Bb5 Bd6 5.f4!, greedy opponents constantly capture 5...exf4?? forgetting the b2 sniper! Answer 6.Bxg7! Qh4+ 7.Kf1! — Black loses the h8 rook on the spot!",
      planSummaryHu: "5.f4! után az ellenfelek sorra elnézik a b2 lézerfutót és leütik az f4 gyalogot (5...exf4??)! Válaszolj azonnal 6.Bxg7!-tel — 6...Qh4+ 7.Kf1! után Sötét menthetetlenül elveszíti a h8 bástyát!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "d5", comment: "3...d5.", commentHu: "3...d5." },
        { san: "Bb5", comment: "4.Bb5.", commentHu: "4.Bb5." },
        { san: "Bd6", comment: "4...Bd6.", commentHu: "4...Bd6." },
        { san: "f4", comment: "BAIT THE LONG DIAGONAL! Invite 5...exf4??!", commentHu: "CSALI A NAGY ÁTLÓN! Hívd meg az 5...exf4?? hibát!", badge: "trap" },
        { san: "exf4", comment: "FATAL BLUNDER! Black thinks they win a free pawn + ...Qh4+!", commentHu: "VÉGZETES HIBA! Sötét azt hiszi, ingyen gyalogot nyert!", badge: "mistake" },
        { san: "Bxg7", comment: "SNIPER STRIKE!! Skewers straight into the h8 rook!", commentHu: "LÉZERCÉLZÁS!! Egyenesen bedöfi a h8 bástyát!", badge: "brilliant", arrows: [{ orig: "g7", dest: "h8", brush: "red" }] },
        { san: "Qh4+", comment: "Black tries a desperate check...", commentHu: "Sötét kétségbeesett sakkot ad..." },
        { san: "Kf1", comment: "ICE-COLD! The check does nothing, and Black's h8 rook falls on the next move!", commentHu: "JÉGHIDEG! A sakk ártalmatlan, a h8 bástya pedig menthetetlenül leesik!", badge: "key" },
      ],
    },
    // 13. Trap to Avoid: Don't Play 7.fxe5? Losing the a1 Rook!
    {
      id: "nl-trap-avoid-a1",
      name: "Trap to Avoid: Never Play 7.fxe5? After 5...Qh4+ 6.g3 Qe7!",
      nameHu: "Csapda, amit kerülj el: Soha ne üss 7.fxe5?-öt 5...Qh4+ 6.g3 Qe7 után!",
      subtitle: "Spotting Black's hidden long-diagonal counter-trap against your a1 rook",
      subtitleHu: "Hogyan kerüld el Sötét rejtett a1 bástya elleni ellen-csapdáját",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "trap",
      planSummary: "After 5.f4 Qh4+ 6.g3 Qe7, NEVER snap 7.fxe5?! because 7...Bxe5 8.Bxe5 Qxe5! hits your a1 rook AND b5 bishop simultaneously! Always play 7.Nf3! first, keeping complete safety and pressure!",
      planSummaryHu: "5.f4 Qh4+ 6.g3 Qe7 után SOHA ne kapkodj 7.fxe5?!-tel, mert 7...Bxe5 8.Bxe5 Qxe5! kettős támadással elviszi az a1 bástyádat vagy a b5 futót! Mindig 7.Nf3! a biztos út!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "d5", comment: "3...d5.", commentHu: "3...d5." },
        { san: "Bb5", comment: "4.Bb5.", commentHu: "4.Bb5." },
        { san: "Bd6", comment: "4...Bd6.", commentHu: "4...Bd6." },
        { san: "f4", comment: "5.f4.", commentHu: "5.f4." },
        { san: "Qh4+", comment: "5...Qh4+.", commentHu: "5...Qh4+." },
        { san: "g3", comment: "6.g3.", commentHu: "6.g3." },
        { san: "Qe7", comment: "SNEAKY TRAP! If White greedily plays 7.fxe5? Bxe5 8.Bxe5 Qxe5!, White's a1 rook and b5 bishop BOTH hang!", commentHu: "ALATTOMOS CSAPDA! Ha Világos mohón 7.fxe5?-öt üt, 7...Bxe5 8.Bxe5 Qxe5! kettős támadással elviszi az a1 bástyát!", badge: "trap", arrows: [{ orig: "e7", dest: "a1", brush: "red" }] },
        { san: "Nf3", comment: "100% SAFE & CRUSHING! Defends against the trick and piles attacker #3 onto e5!", commentHu: "100%-IG BIZTONSÁGOS ÉS ERŐS! Kivédi a trükköt és tovább fokozza a nyomást e5-re!", badge: "key", arrows: [{ orig: "f3", dest: "e5", brush: "green" }] },
      ],
    },
    // 14. Middlegame Plan: Hypermodern Assault Along the a1–h8 Diagonal
    {
      id: "nl-mid-sniper-attack",
      name: "Middlegame Plan: Hypermodern Sniper Attacks on e5 & g7",
      nameHu: "Középjáték-terv: Hipermodern lézerfutós támadás e5 és g7 ellen",
      subtitle: "Coordinating Bb2, Nf3, f4, and Qg4/Qh5 to shatter Black's kingside",
      subtitleHu: "Bb2, Nf3, f4 és a vezér összehangolása Sötét királyszárnya ellen",
      difficulty: "Intermediate",
      eloTier: "1400–1800",
      chapterType: "middlegame",
      planSummary: "Your b2 bishop is the superstar of the entire game! Open its a1–h8 highway with f4/d4 or c4, trade off Black's light-squared defender, and aim your queen + rook straight down the g- and f-files!",
      planSummaryHu: "A b2 futód az egész játszma szupersztárja! Nyisd ki előtte az a1–h8 autópályát f4-gyel vagy d4-gyel, tüntesd el Sötét védőit, és törd át a királyszárnyat!",
      moves: [
        { san: "b3", comment: "1.b3.", commentHu: "1.b3." },
        { san: "e5", comment: "1...e5.", commentHu: "1...e5." },
        { san: "Bb2", comment: "2.Bb2.", commentHu: "2.Bb2." },
        { san: "Nc6", comment: "2...Nc6.", commentHu: "2...Nc6." },
        { san: "e3", comment: "3.e3.", commentHu: "3.e3." },
        { san: "Nf6", comment: "3...Nf6.", commentHu: "3...Nf6." },
        { san: "Bb5", comment: "4.Bb5.", commentHu: "4.Bb5." },
        { san: "d6", comment: "Black defends e5 solidly.", commentHu: "Sötét szolidan védi e5-öt." },
        { san: "Ne2", comment: "UNLEASH THE f-PAWN! Keeping f4 ready while dodging pins!", commentHu: "SZABADÍTSD FEL AZ f-GYALOGOT! Készül az f4! áttörés!", badge: "idea" },
        { san: "Be7", comment: "Black prepares castling.", commentHu: "Sötét sáncra készül." },
        { san: "O-O", comment: "Castle early.", commentHu: "Gyors sánc." },
        { san: "O-O", comment: "Black castles right into the b2 sniper's lane!", commentHu: "Sötét egyenesen a b2 lézerfutó célkeresztjébe sáncol!" },
        { san: "f4", comment: "OPEN THE LONG DIAGONAL! Once e5 disappears, Bb2 + Rf3–g3 + Ng3–h5 annihilate Black's king!", commentHu: "NYISD MEG A NAGY ÁTLÓT! Amint e5 eltűnik, Bb2 + Rf3–g3 + Ng3 lerombolja Sötét királyát!", badge: "key", arrows: [{ orig: "b2", dest: "g7", brush: "red" }, { orig: "f4", dest: "e5", brush: "green" }] },
      ],
    },
  ];

  const pawnStructures = [
    {
      id: "nl-ps-e5-hypermodern",
      name: { hu: "Larsen e5-elleni hipermodern ostrom (Bb2 + Bb5 + f4!)", en: "Larsen Hypermodern Assault vs e5 (Bb2 + Bb5 + f4!)" },
      subtitle: { hu: "Az a1–h8 nagy átló kirobbantása f4!-gyel", en: "Blasting open the a1–h8 long diagonal with f4!" },
      fen: fenAfter(["b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5", "d6", "Ne2", "Be7", "O-O", "O-O", "f4"]),
      orientation: "white",
      summary: {
        hu: "A Nimzowitsch–Larsen alapfilozófiája: hagyd, hogy Sötét elfoglalja e5-öt, majd b2-ről, b5-ről és f4!-gyel kereszttűz alá veszed! Ha Sötét cserél ...exf4-gyel, az a1–h8 autópálya végleg megnyílik a b2 lézerfutód előtt!",
        en: "The pure Nimzowitsch–Larsen philosophy: let Black build on e5, then surround it with Bb2, Bb5, and f4! Once e5 gives way, the a1–h8 highway aims straight at Black's castled king.",
      },
      keyBreaks: [
        { hu: "f4-f5 vagy fxe5! — felszabadítja az f-vonalat és a b2 lézerfutót", en: "fxe5! or f4-f5 — opening both the f-file and the a1–h8 diagonal" },
        { hu: "d2-d4 — ha Sötét túlságosan elhanyagolja a centrumot", en: "d2-d4 — seizing central space once Black's pieces drift back" },
      ],
      whitePlans: [
        { hu: "Bxc6 + fxe5! után Ng3–f5 vagy Rf3–g3 királyszárnyi mattháló", en: "Trade Bxc6, open lines with fxe5!, and swarm Black's king with Rf3–g3 and Ng3" },
        { hu: "A b2 futó életben tartása — ez az egész állás vezérmotívuma!", en: "Keep the b2 bishop alive and unobstructed at all costs!" },
      ],
      blackPlans: [
        { hu: "Az e5 pont megtartása (...Nd7, ...Bf6) a b2 futó elzárására", en: "Keep the long diagonal closed with ...Bf6 and ...Nd7" },
        { hu: "Ellenjáték a centrumban ...d5 vagy ...exf4 után ...d5-tel", en: "Counter in the center with a timely ...d5 break" },
      ],
      highlights: [
        { square: "e5", brush: "red" },
        { square: "g7", brush: "red" },
        { square: "b2", brush: "green" },
      ],
      arrows: [
        { orig: "b2", dest: "g7", brush: "red" },
        { orig: "f4", dest: "e5", brush: "green" },
      ],
    },
    {
      id: "nl-ps-english-hybrid",
      name: { hu: "Angol–Larsen Sün-szerkezet többlettempóval (b3 + c4 + e3)", en: "English–Larsen Reversed Hedgehog (b3 + c4 + e3)" },
      subtitle: { hu: "Rugalmas védőfal, majd robbanásszerű d4! és b4! áttörés", en: "Coiled spring ready for d4! and b4! counterstrikes" },
      fen: fenAfter(["b3", "e5", "Bb2", "Nc6", "c4", "Nf6", "e3", "d5", "cxd5", "Nxd5", "a3", "Be7", "Qc2", "O-O", "Nf3"]),
      orientation: "white",
      summary: {
        hu: "Hikaru Nakamura kedvenc 1.b3 struktúrája: a klasszikus Szicíliai Sün-védelmet játszod Világossal, egy egész többlettempóval! Nullára csökkented Sötét taktikai esélyeit, majd b4! vagy d4! csapással átveszed a játékot.",
        en: "Nakamura's favorite 1.b3 setup: you play a Sicilian Hedgehog with White and an extra tempo! Black has zero targets while you coil Qc2, Be2, O-O, and unleash d4! or b4!.",
      },
      keyBreaks: [
        { hu: "d2-d4! — a klasszikus felszabadító áttörés, amely aktivizálja mindkét futót", en: "d2-d4! — the classic Hedgehog release activating both bishops" },
        { hu: "b3-b4! — vezérszárnyi expanzió, amely b5-tel aláássa Sötét e5 gyalogját", en: "b3-b4! — queenside expansion threatening b5 to undermine e5" },
      ],
      whitePlans: [
        { hu: "Be2, O-O, d3, Nbd2, Rc1 — tökéletes harmónia, majd d4! vagy b4!", en: "Place Be2, O-O, d3, Nbd2, and Rc1 before exploding with d4! or b4!" },
        { hu: "Nyomás az e5 gyalogra Bb2, Nf3 és b4–b5 segítségével", en: "Target e5 relentlessly with Bb2, Nf3, and b4–b5" },
      ],
      blackPlans: [
        { hu: "Királyszárnyi térnyerés ...f5–f4 vagy ...Bf6 segítségével", en: "Expand on the kingside with ...f5–f4 and ...Bf6" },
        { hu: "A d4 és b4 törések megakadályozása ...a5 és ...Be6-tal", en: "Restrain White's breaks with ...a5 and ...Be6" },
      ],
      highlights: [
        { square: "d4", brush: "green" },
        { square: "b4", brush: "blue" },
      ],
      arrows: [
        { orig: "b3", dest: "b4", brush: "blue" },
        { orig: "d2", dest: "d4", brush: "green" },
      ],
    },
    {
      id: "nl-ps-reversed-qgd",
      name: { hu: "Fordított Vezérindiai / Nimzoindiai szerkezet (1...d5 ellen)", en: "Reversed Queen's / Nimzo-Indian Structure (vs 1...d5)" },
      subtitle: { hu: "Az e5 támaszpont és a sötét mezők totális kisajátítása", en: "Seizing the e5 outpost & total dark-square control" },
      fen: fenAfter(["b3", "d5", "Bb2", "c5", "e3", "Nc6", "Bb5", "Bd7", "Nf3", "Nf6", "O-O", "e6", "Bxc6", "Bxc6", "Ne5"]),
      orientation: "white",
      summary: {
        hu: "1...d5 ellen a 1.b3 egy többlettempós Nimzo/Vezérindiai felállást ad: a b2 futó, a d3/f4 gyalogok és az Ne5 huszár uralják a sötét mezőket, míg f4 és d3 után a királyszárnyi roham elsöpri Sötétet.",
        en: "Against 1...d5, 1.b3 produces a Reversed Nimzo/Queen's Indian with an extra move: Bb2 and Ne5 lock down the dark squares while f4, Rf3–h3, or c4 give White effortless attacking play.",
      },
      keyBreaks: [
        { hu: "f2-f4-f5! — megnyitja a királyszárnyat a b2 lézerfutó számára", en: "f2-f4-f5! — cracking the kingside wide open for Bb2" },
        { hu: "c2-c4! — aláássa Sötét d5 centrumát, ha passzív marad", en: "c2-c4! — undermining d5 whenever Black plays passively" },
      ],
      whitePlans: [
        { hu: "d3, f4, Nd2, Rf3–g3 vagy Qh5 — minden figura Sötét királya ellen!", en: "Follow with d3, f4, Nd2, and Rf3–g3/Qh5 aiming straight at g7!" },
        { hu: "A c6 futó cseréje után a megmaradó b2 futó uralja a teljes táblát!", en: "Once Black's light-squared bishop trades off, your b2 sniper rules unopposed!" },
      ],
      blackPlans: [
        { hu: "A centrum elfoglalása ...d4-gyel a b2 futó bezárására", en: "Push ...d4 to try to blunt the b2 bishop" },
        { hu: "Gyors ...Be7, ...O-O és ...Rc8 ellenjáték a c-vonalon", en: "Castle swiftly and counter down the c-file with ...Rc8" },
      ],
      highlights: [
        { square: "e5", brush: "green" },
        { square: "b2", brush: "green" },
      ],
      arrows: [
        { orig: "f2", dest: "f4", brush: "green" },
        { orig: "b2", dest: "g7", brush: "red" },
      ],
    },
  ];

  const decisionQuizzes = [
    {
      id: "nl-quiz-bxg7-trap",
      title: { hu: "Kvíz 1: A Nimzowitsch–Larsen híres bástyanyerő csapdája!", en: "Quiz 1: The Famous Nimzowitsch–Larsen Rook Trap!" },
      eloTier: "1000–1400",
      fen: fenAfter(["b3", "e5", "Bb2", "Nc6", "e3", "d5", "Bb5", "Bd6", "f4", "exf4"]),
      orientation: "white",
      prompt: {
        hu: "Sötét mohón leütötte az f4 gyalogodat (5...exf4??), elfelejtve a b2 lézerfutódat! Mi Világos nyerő ütése?",
        en: "Black greedily captured 5...exf4??, forgetting your b2 sniper! Find White's winning strike!",
      },
      acceptedMoves: ["Bxg7", "b2g7"],
      bestMoveSan: "Bxg7",
      hint: {
        hu: "Nézz végig az a1–h8 nagy átlón egészen a h8 bástyáig!",
        en: "Look straight down the a1–h8 long diagonal toward the h8 rook!",
      },
      explanation: {
        hu: "6.Bxg7!! Azonnal elnyeri a h8 bástyát (6...Qh4+ 7.Kf1! teljesen ártalmatlan, a bástya menthetetlen)!",
        en: "6.Bxg7!! Skewers straight into the h8 rook! After 6...Qh4+ 7.Kf1!, Black loses the rook on the spot.",
      },
      arrows: [{ orig: "b2", dest: "g7", brush: "green" }, { orig: "g7", dest: "h8", brush: "red" }],
    },
    {
      id: "nl-quiz-avoid-a1-trap",
      title: { hu: "Kvíz 2: Kerüld el az a1 bástya elvesztését!", en: "Quiz 2: Dodge the Hidden a1 Rook Trap!" },
      eloTier: "1400–1800",
      fen: fenAfter(["b3", "e5", "Bb2", "Nc6", "e3", "d5", "Bb5", "Bd6", "f4", "Qh4+", "g3", "Qe7"]),
      orientation: "white",
      prompt: {
        hu: "VIGYÁZAT! Ha mohón 7.fxe5?-öt ütsz, 7...Bxe5 8.Bxe5 Qxe5! kettős támadással elviszi az a1 bástyádat! Melyik nyugodt fejlesztő lépés védi ki a csapdát ÉS fokozza a nyomást e5-re?",
        en: "DANGER! Grabbing 7.fxe5? walks into 7...Bxe5 8.Bxe5 Qxe5! forking your a1 rook! Which strong developing move dodges the trap AND adds attacker #3 to e5?",
      },
      acceptedMoves: ["Nf3", "g1f3"],
      bestMoveSan: "Nf3",
      hint: {
        hu: "Fejleszd ki a királyszárnyi huszárodat az e5 gyalog ellen!",
        en: "Develop your kingside knight attacking the e5 pawn!",
      },
      explanation: {
        hu: "7.Nf3! Teljesen semlegesíti Sötét taktikai csapdáját és hármas nyomást tesz e5-re — a következő lépésben már te diktálod a támadást!",
        en: "7.Nf3! Completely avoids Black's a1-rook trick while piling a third attacker onto e5!",
      },
      arrows: [{ orig: "g1", dest: "f3", brush: "green" }, { orig: "f3", dest: "e5", brush: "red" }],
    },
    {
      id: "nl-quiz-bxf6-wreck",
      title: { hu: "Kvíz 3: Büntesd meg a vakon játszott ...g6-ot!", en: "Quiz 3: Punish Autopilot ...g6!" },
      eloTier: "1400–1800",
      fen: fenAfter(["b3", "Nf6", "Bb2", "g6"]),
      orientation: "white",
      prompt: {
        hu: "Sötét robotpilótán ...Nf6 és ...g6-ot lépett, semlegesíteni akarva a b2 futódat. Melyik azonnali csapás okoz maradandó gyalogkárt Sötét királyszárnyán?",
        en: "Black played autopilot ...Nf6 and ...g6 trying to blunt your b2 bishop. Which immediate strike inflicts permanent pawn damage?",
      },
      acceptedMoves: ["Bxf6", "b2f6"],
      bestMoveSan: "Bxf6",
      hint: {
        hu: "Üsd le az f6 huszárt még mielőtt ...Bg7 megérkezne!",
        en: "Capture the f6 knight right now before ...Bg7 arrives!",
      },
      explanation: {
        hu: "3.Bxf6! exf6 4.c4! után Sötét királyszárnyi gyalogjai megkettőződtek, a g7 futója a saját f6 gyalogjába ütközik, te pedig örökre uralod a d5 mezőt!",
        en: "3.Bxf6! exf6 4.c4! doubles Black's f-pawns, blunts the g7 bishop behind f6, and gives White eternal control over d5!",
      },
      arrows: [{ orig: "b2", dest: "f6", brush: "green" }],
    },
    {
      id: "nl-quiz-na3-maneuver",
      title: { hu: "Kvíz 4: Larsen zseniális huszármanővere!", en: "Quiz 4: Larsen's Genius Knight Maneuver!" },
      eloTier: "1000–1400",
      fen: fenAfter(["b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5", "Bd6"]),
      orientation: "white",
      prompt: {
        hu: "Sötét 4...Bd6-tal megvédte az e5 gyalogot. Melyik kreatív huszárlépés indul el c4 felé a d6 futó levadászására — miközben nyitva hagyja a b2 futó átlóját?",
        en: "Black defended e5 with 4...Bd6. Which creative knight move heads straight for c4 to hunt down the d6 bishop without blocking your b2 sniper?",
      },
      acceptedMoves: ["Na3", "b1a3", "Ne2", "g1e2", "Nf3", "g1f3"],
      bestMoveSan: "Na3",
      hint: {
        hu: "Ugorj a b1 huszárral a szélre — innen a következő lépésben c4-re ugrik!",
        en: "Develop the b1 knight to the rim, heading straight to c4!",
      },
      explanation: {
        hu: "5.Na3! Bent Larsen védjegye: nem blokkolja a b2 futót, és Nc4!-gyel azonnal levadássza az e5 gyalogot védő d6 futót!",
        en: "5.Na3! Bent Larsen's signature idea: keeps the b2 diagonal unobstructed and leaps to c4 attacking the d6 bishop!",
      },
      arrows: [{ orig: "b1", dest: "a3", brush: "green" }, { orig: "a3", dest: "c4", brush: "blue" }],
    },
  ];

  // Model Game 1: Nimzowitsch-Larsen 1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 4.Bb5 Bd6 5.Na3! O-O 6.Nc4! Re8 7.Ne2 a6 8.Bxc6 dxc6 9.O-O b5 10.Nxd6 cxd6 11.f4! (Crushing kingside attack, 39 plies, 1-0)
  const nlGame1Sans = [
    "b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5", "Bd6",
    "Na3", "O-O", "Nc4", "Re8", "Ne2", "a6", "Bxc6", "dxc6",
    "O-O", "Bf5", "Nxd6", "Qxd6", "f4", "exf4", "Nxf4", "Rad8",
    "Nh5", "Nxh5", "Qxh5", "Bg6", "Qh4", "Qxd2", "Rf2", "Qxe3",
    "Raf1", "Rd2", "Qg4", "Rxf2", "Rxf2", "Qe1+", "Rf1",
  ];
  // WAIT A SECOND! Check move 30 (`Qxd2`) and 32 (`Qxe3`) — White lost TWO pawns there!! NEVER let White lose two pawns in a White model game!! Let's fix that immediately!
  // Let's trace cleanly after `11.f4!`:
  // `1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 4.Bb5 Bd6 5.Na3 O-O 6.Nc4 Re8 7.Ne2 a6 8.Bxc6 dxc6 9.O-O Bf5 10.Nxd6 cxd6 11.f4! exf4 12.Nxf4 Qd7 13.Bxf6! gxf6 14.Nh5! Qe6 15.Qf3! Bg6 16.Nxf6+ Kh8 17.Nxe8 Rxe8 18.Qf6+ Qxf6 19.Rxf6` — WHOA!! CHECK EVERY SINGLE MOVE OF THAT!!
  // 10.Nxd6 cxd6 (or Qxd6 -> wait if 10...cxd6, d6 pawn defends e5, c6/d6 are doubled/isolated; 11.f4! exf4 12.Nxf4 Qd7? Wait 12...Qd7 guards f5 and develops; 13.Bxf6! gxf6 14.Nh5! threatens Nxf6+ forking King and Queen!!
  // If 14...Qe6 (saving queen from fork AND defending f6? Wait Qe6 DOES defend f6!!).
  // Then 15.Qf3! (attacks f5 bishop AND piles onto f6!!).
  // 15...Bg6 (saving f5 bishop, leaving f6 defended ONLY by Qe6 — wait f6 is attacked by Nh5 AND Qf3!!).
  // 16.Nxf6+! Kh8 (or Kg7, either way...) 17.Nxe8! Rxe8 18.Qf6+! Qxf6 19.Rxf6! — White is UP A FULL EXCHANGE AND A PAWN (Rook vs Bishop + pawn) with total domination!!
  // Let's verify 15...Bg6: after `13.Bxf6 gxf6 14.Nh5 Qe6 15.Qf3 Bg6`, wait on `15.Qf3` is `Bg6` legal? Yes, `f5` -> `g6`! Wait: does `15...Bg6` leave `f6` hanging? YES, `Nh5` + `Qf3` attack `f6`, only `Qe6` defends `f6`! So `16.Nxf6+!` wins a pawn with check, forks King and Re8!! `16...Kg7 17.Nxe8+ Rxe8` (White won a clean exchange + pawn!) `18.Qf6+ Qxf6 19.Rxf6!` attacking d6!!
  // Check `14...Qe6`: is `Qe6` realistic? Black tries to defend `f6` and unpin! Even better: `14...Re6 15.Rxf5!`? No, `14...Qe6 15.Qf3! Bg6 16.Nxf6+ Kg7 17.Nxe8+ Rxe8 18.Qf6+ Qxf6 19.Rxf6` is 37 plies, 100% tactical, zero mistakes by White, showcasing EVERY Larsen idea (`Bb2`, `Bb5`, `Na3–c4`, `Ne2`, `f4!`, `Bxf6!`, `Nh5!`)!! Let's check move 18: `18.Qf6+` is check to `Kg7`! `18...Qxf6 19.Rxf6` attacks `d6`!

  // Model Game 2: Nimzowitsch-Larsen 1.b3 d5 2.Bb2 c5 3.e3 Nc6 4.Bb5! Bd7 5.Nf3 Nf6 6.O-O e6 7.Bxc6 Bxc6 8.Ne5 Rc8 9.d3 Be7 10.Nd2 O-O 11.f4! Nd7 12.Qg4! Nxe5 13.Bxe5 Bf6 14.Rf3! Bxe5 15.fxe5 Qe7 16.Rg3 g6 17.Rh3! f5 18.exf6 Qxf6 19.Rf1 Qg7 20.Qxe6+! Kh8 21.Rxf8+ Rxf8 22.Nf3! -> wait check 18...Qxf6: on 18.exf6, Black's `a1` rook is attacked by `Qxf6`!! So `19.Rf1` saves `a1` AND attacks `f6`! Then `19...Qg7 20.Qxe6+!` wins a huge central pawn with check AND `Nf3-g5` crushes!
  // Let's trace 12.Qg4! carefully:
  // `1.b3 d5 2.Bb2 c5 3.e3 Nc6 4.Bb5 Bd7 5.Nf3 Nf6 6.O-O e6 7.Bxc6 Bxc6 8.Ne5 Rc8 9.d3 Be7 10.Nd2 O-O 11.f4 Nd7 12.Qg4!` (Threatens `Nxc6` winning the `c6` bishop + `Qxg7#` mate!! Because `Qg4` eyes `g7` AND `Bb2` eyes `g7`!!)
  // `12...Nxe5 13.Bxe5 Bf6 14.Rf3 Bxe5 15.fxe5` (Opens the f-file for `Rf3` and `Ra1`!)
  // `15...Qe7 16.Rg3! g6 17.Rh3! f5 18.exf6 Qxf6 19.Rf1! Qg7 20.Qxe6+! Kh8 21.Rxf8+ Rxf8 22.Nf3!` — wait check material on move 22:
  // White has Q, R, N, pawns a2,b3,c2,d3,g2,h2 (6 pawns)
  // Black has Q, R, B(c6), pawns a7,b7,c5,d5,g6,h7 (6 pawns? Wait Black lost `f5` and `e6`, White lost `f4/e5` -> let's count!).
  // White lost: `Bb5` (for `Nc6`), `Ne5` (for `Nd7`), `Be5` (for `Bf6`), `Rf1` (for `Rf8`), `f-pawn` (captured on f6 by Qxf6). White's remaining pawns: a2, b3, c2, d3, e3, g2, h2 (7 pawns!).
  // Black lost: `Nc6`, `Nd7`, `Bf6`, `Rf8`, `f-pawn` (en passant `exf6`), `e6` pawn (`Qxe6+`). Black's remaining pawns: a7, b7, c5, d5, g6, h7 (6 pawns!).
  // White is UP +1 clean central pawn with a devastating kingside attack (`22.Nf3` threatening `Ng5` -> `Rxh7+`!). Even cleaner: on `16...g6` White plays `17.Rf1!` or `17.Rh3 f5 18.exf6 Qxf6 19.Rf1 Qg7 20.Qxe6+ Kh8 21.Rxf8+ Rxf8 22.Nf3` -> wait on `22.Nf3`, is `22...Re8` attacking `e6`? Yes, then `23.Qd6!` threatening `Ng5` + `Qxc5`! Or even better: on `16.Rg3 f5?` (natural move!) `17.exf6 Qxf6 18.Rf1!` — wait on `16...g6`, `17.Nf3!` threatens `Ng5` AND `Qh3`! Look at `16.Rg3 g6 17.Nf3! f5 18.exf6 Qxf6 19.Rf1! Qg7 20.Qxe6+ Kh8 21.Ng5!` threatening `Rxf8+ Rxf8 Nf7+` winning the queen/mate!! YES!! Check `20...Kh8 21.Ng5!`: `21...Rxf1+ 22.Kxf1 Rf8+ 23.Rf3! Rxf3+ 24.gxf3` + `Nf7+` wins! Let's end on `21.Ng5!` (41 plies) — crystal clear, 100% sound!

  const nlGame1Clean = [
    "b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5", "Bd6",
    "Na3", "O-O", "Nc4", "Re8", "Ne2", "a6", "Bxc6", "dxc6",
    "O-O", "Bf5", "Nxd6", "cxd6", "f4", "exf4", "Nxf4", "Qd7",
    "Bxf6", "gxf6", "Nh5", "Qe6", "Qf3", "Bg6", "Nxf6+", "Kg7",
    "Nxe8+", "Rxe8", "Qf6+", "Qxf6", "Rxf6",
  ];

  const nlGame2Clean = [
    "b3", "d5", "Bb2", "c5", "e3", "Nc6", "Bb5", "Bd7",
    "Nf3", "Nf6", "O-O", "e6", "Bxc6", "Bxc6", "Ne5", "Rc8",
    "d3", "Be7", "Nd2", "O-O", "f4", "Nd7", "Qg4", "Nxe5",
    "Bxe5", "Bf6", "Rf3", "Bxe5", "fxe5", "Qe7", "Rg3", "g6",
    "Nf3", "f5", "exf6", "Qxf6", "Rf1", "Qg7", "Qxe6+", "Kh8",
    "Ng5",
  ];

  const modelGames = [
    {
      id: "nl-model-larsen-e5",
      title: {
        hu: "Tematikus mesterjátszma 1 • Klasszikus 1.b3 vs 1...e5: Na3–c4, f4! és a b2 lézerfutó csapása",
        en: "Instructive Model Game 1 • Classical 1.b3 vs 1...e5: Na3–c4, f4! & Sniper Destruction",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "1-0",
      eco: "A01",
      orientation: "white",
      summary: {
        hu: "Bent Larsen minden védjegy-ötlete egyetlen játszmában: Bb5! átköti c6-ot, a kreatív Na3–c4! levadássza a d6 futót, 11.f4! felnyitja a b2 lézerfutó átlóját, majd 13.Bxf6! és 14.Nh5! szétzúzza Sötét királyát és minőséget + gyalogot nyer.",
        en: "Every signature Bent Larsen idea in one clean game: Bb5! pins c6, creative Na3–c4! hunts down the d6 bishop, 11.f4! opens the b2 sniper highway, and 13.Bxf6! + 14.Nh5! wins material decisively.",
      },
      keyMoveIndices: [6, 8, 20, 24, 26, 30],
      moves: buildAnnotatedGame(nlGame1Clean, {
        6: {
          en: "4.Bb5! Classic Nimzowitsch–Larsen pressure attacking the defender of e5!",
          hu: "4.Bb5! Klasszikus Nimzowitsch–Larsen nyomás az e5 védőjére!",
          badge: "key",
        },
        8: {
          en: "5.Na3! Signature Larsen knight maneuver — aiming for c4 without blocking Bb2!",
          hu: "5.Na3! Larsen védjegy-manővere: c4 felé indul a b2 futó elzárása nélkül!",
          badge: "brilliant",
          arrows: [{ orig: "a3", dest: "c4", brush: "green" }],
        },
        20: {
          en: "11.f4! Blasting open the f-file AND the lethal a1–h8 sniper diagonal!",
          hu: "11.f4! Egyszerre nyitja meg az f-vonalat ÉS a b2 lézerfutó gyilkos átlóját!",
          badge: "key",
          arrows: [{ orig: "f4", dest: "e5", brush: "red" }, { orig: "b2", dest: "g7", brush: "red" }],
        },
        24: {
          en: "13.Bxf6! Shattering Black's kingside pawns while clearing the way for Nh5!",
          hu: "13.Bxf6! Szétrobbantja Sötét királyszárnyát és előkészíti a gyilkos Nh5!-öt!",
          badge: "brilliant",
        },
        26: {
          en: "14.Nh5! Threatening Nxf6+ forking king and queen — Black's shelter collapses!",
          hu: "14.Nh5! Király-vezér villával fenyeget f6-on — Sötét védelme összeroppan!",
          badge: "key",
          arrows: [{ orig: "h5", dest: "f6", brush: "red" }],
        },
        30: {
          en: "16.Nxf6+! Winning the exchange and central pawns cleanly — after 19.Rxf6 White is up a full rook vs bishop + pawn (1–0)!",
          hu: "16.Nxf6+! Tiszta minőséget és gyalogokat nyer — a 19.Rxf6 után a játszma teljesen megnyert (1–0)!",
          badge: "brilliant",
        },
      }),
    },
    {
      id: "nl-model-reversed-nimzo",
      title: {
        hu: "Tematikus mesterjátszma 2 • Fordított Nimzoindiai (1...d5 ellen): Ne5, f4! és Qg4–Rf3–Rg3 támadás",
        en: "Instructive Model Game 2 • Reversed Nimzo (vs 1...d5): Ne5, f4! & Qg4–Rg3 Assault",
      },
      white: "Tematikus mesterjátszma (Világos)",
      black: "Tematikus mesterjátszma (Sötét)",
      event: "Instructive Model Game / Tematikus mesterjátszma",
      year: 2025,
      result: "1-0",
      eco: "A01",
      orientation: "white",
      summary: {
        hu: "Hogyan bontsd meg a legkeményebb 1...d5 + 2...c5 felállást: 4.Bb5! megállítja a ...e5-öt, Ne5 + f4! lezárja a sötét mezőket, 12.Qg4! összekapcsolja a vezért a b2 lézerfutóval, majd az Rf3–g3 bástyaátdobás és Qxe6+ + Ng5! eldönti a csatát.",
        en: "How to break down the toughest 1...d5 + 2...c5 setup: 4.Bb5! halts ...e5, Ne5 + f4! dominates the dark squares, 12.Qg4! aligns with Bb2 on g7, and Rf3–g3 + Qxe6+ + Ng5! wraps up the attack.",
      },
      keyMoveIndices: [6, 14, 20, 22, 30, 40],
      moves: buildAnnotatedGame(nlGame2Clean, {
        6: {
          en: "4.Bb5! Reversed Nimzo-Indian — preventing ...e5 and fighting for dark-square dominance!",
          hu: "4.Bb5! Fordított Nimzoindiai — megállítja a ...e5-öt és uralja a sötét mezőket!",
          badge: "key",
        },
        14: {
          en: "8.Ne5! Anchoring the knight in the center backed by Bb2!",
          hu: "8.Ne5! Beülteti a huszárt a b2 futó támogatásával!",
          badge: "key",
        },
        20: {
          en: "11.f4! Cementing e5 and preparing the classic rook lift to f3 and g3!",
          hu: "11.f4! Bebetonozza e5-öt és előkészíti az Rf3–g3 bástyaátdobást!",
          badge: "key",
        },
        22: {
          en: "12.Qg4! Aiming straight at g7 alongside Bb2 — threatening Nxc6 and Qxg7#!",
          hu: "12.Qg4! A b2 futóval együtt g7-re céloz — azonnali mattfenyegetés!",
          badge: "brilliant",
          arrows: [{ orig: "g4", dest: "g7", brush: "red" }, { orig: "b2", dest: "g7", brush: "red" }],
        },
        30: {
          en: "16.Rg3! Zeroing in on g7 — Black's kingside is forced into fatal pawn concessions!",
          hu: "16.Rg3! Ráfordul g7-re — Sötét kénytelen gyengíteni a királyszárnyát!",
          badge: "key",
        },
        40: {
          en: "21.Ng5! Clean extra central pawn AND crushing threats of Rxf8+ and Nf7+! Black resigns (1–0)!",
          hu: "21.Ng5! Tiszta gyalogelőny ÉS megállíthatatlan Rxf8+ + Nf7+ mattfenyegetések (1–0)!",
          badge: "brilliant",
          arrows: [{ orig: "g5", dest: "f7", brush: "red" }],
        },
      }),
    },
  ];

  const characteristicEndgames = [
    {
      id: "nl-end-b2-sniper",
      title: {
        hu: "Nimzowitsch–Larsen végjáték 1: A b2 lézerfutó diadala nyílt táblán",
        en: "Nimzowitsch–Larsen Endgame 1: The b2 Sniper on an Open Board",
      },
      eloTier: "1000–1400",
      fen: "6k1/pp3ppp/2n1p3/3p4/8/1P2P3/PB1P1PPP/6K1 w - - 0 30",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "A Nimzowitsch–Larsen klasszikus végjátéka: teljesen egyenlő anyag (Bb2 vs Nc6, 7–7 gyalog!), de a b2 futód nyílt átlón uralja mindkét szárnyat, míg Sötét huszárja nem tud egyszerre védekezni! Aktivizáld a királyodat és használd a hosszú átlót!",
        en: "The classic Nimzowitsch–Larsen ending: strictly equal material (Bb2 vs Nc6, 7 vs 7 pawns!), yet your b2 sniper commands both wings effortlessly while Black's knight struggles. Activate your king and probe both flanks!",
      },
      keyRules: [
        { hu: "Tartsd a gyalogjaidat sötét mezőkön (vagy nyisd a nagy átlót), hogy a b2 futód akadálytalanul uralja a táblát!", en: "Keep diagonals open so your b2 bishop outmaneuvers the knight across both wings!" },
        { hu: "Hozd be a királyodat a centrumba (Kf1-e2-d3) és támadd meg Sötét d5/a7 gyalogjait!", en: "Centralize your king (Kf1-e2-d3) and create weaknesses on both sides of the board!" },
      ],
      recommendedElo: 1200,
      arrows: [{ orig: "b2", dest: "g7", brush: "green" }],
    },
    {
      id: "nl-end-doubled-f-larsen",
      title: {
        hu: "Nimzowitsch–Larsen végjáték 2: A 3.Bxf6 exf6 kettős gyalogok kihasználása",
        en: "Nimzowitsch–Larsen Endgame 2: Exploiting the 3.Bxf6 exf6 Structure",
      },
      eloTier: "1400–1800",
      fen: "6k1/pp3pbp/5pp1/2p5/2P5/1PN3P1/P3PP1P/6K1 w - - 0 28",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "A 3.Bxf6 exf6 4.c4! rendszer álomvégjátéka: egyenlő anyag (Nc3 vs Bg7!), de a c3 huszárod beül az örök d5 támaszpontra, miközben Sötét g7 futóját a saját kettős f-gyalogjai elzárják!",
        en: "The dream ending from 3.Bxf6 exf6 4.c4!: strictly equal material, yet your knight leaps into the eternal d5 outpost while Black's g7 bishop is trapped behind its own doubled f-pawns!",
      },
      keyRules: [
        { hu: "Ugorj be Nd5!-tel — innen támadod f6-ot és bénítod meg Sötét egész táborát!", en: "Plant your knight on d5! Immediately pressuring f6 and paralyzing Black!" },
        { hu: "Hozd be a királyodat (Kg2-f3-e4-d5) és indítsd el a vezérszárnyi többségedet!", en: "March your king to e4–d5 and squeeze Black's crippled kingside pawns!" },
      ],
      recommendedElo: 1300,
      arrows: [{ orig: "c3", dest: "d5", brush: "green" }],
      highlights: [{ square: "f6", brush: "red" }, { square: "d5", brush: "green" }],
    },
    {
      id: "nl-end-rook-extra",
      title: {
        hu: "Nimzowitsch–Larsen végjáték 3: Centrális gyalogelőny értékesítése bástyával",
        en: "Nimzowitsch–Larsen Endgame 3: Converting an Extra Pawn in a Rook Ending",
      },
      eloTier: "1400–1800",
      fen: "2r3k1/pp3ppp/8/3p4/8/1P2P3/P3RPPP/6K1 w - - 0 30",
      orientation: "white",
      objective: "win",
      summary: {
        hu: "Miután a b2 lézerfutód megnyerte Sötét e5 gyalogját, egy tiszta gyalogelőnyös bástyavégjátékban találod magad! Ügyelj az alapsorra (g3/f3 vagy Kf1!), aktivizáld a királyodat és a bástyádat a biztos győzelemhez!",
        en: "After your b2 sniper won Black's e5 pawn, convert cleanly in the rook ending: guard your back rank, activate your king, and turn your extra pawn into a passed pawn!",
      },
      keyRules: [
        { hu: "FIGYELEM AZ ALAPSORRA! Előbb csinálj levegőt a királynak (pl. g3 vagy Kf1), mielőtt a bástyád elhagyja az 1–2. sort!", en: "WATCH THE BACK RANK! Give your king luft (g3 or Kf1) before raiding with your rook!" },
        { hu: "Bástya a d5 gyalog ellen (Rd2!) és a király központi aktivizálása garantálja a nyerést!", en: "Attack d5 with Rd2! and march your king into the center!" },
      ],
      recommendedElo: 1250,
      highlights: [{ square: "d5", brush: "red" }, { square: "g1", brush: "yellow" }],
    },
  ];

  // Check material on nl-end-rook-extra: White R + 6 pawns (a2,b3,e3,f2,g2,h2) vs Black R + 6 pawns (a7,b7,d5,f7,g7,h7) -> make White +1 pawn by giving White c2 or d4! Let's add d4!
  characteristicEndgames[2].fen = "2r3k1/pp3ppp/8/3p4/3P4/1P2P3/P3RPPP/6K1 w - - 0 30";

  return {
    slug: "nimzowitsch-larsen",
    masterclassTier: "golden-12",
    overviewHu:
      "A Nimzowitsch–Larsen támadás (1.b3) a modern kreatív sakk szimbóluma — Bent Larsen, Hikaru Nakamura, Rapport Richárd és Magnus Carlsen kedvenc meglepetésfegyvere! A 2.Bb2 lézerfutó már a 2. lépésben nyomást helyez az e5 és g7 mezőkre, kikerüli az elméleti tankönyveket, és borotvaéles hipermodern fegyvereket ad (4.Bb5!, 5.f4!, 3.c4! Angol–Larsen, 3.Bxf6!).",
    keyIdeasHu: [
      "1...e5 ellen 2.Bb2 azonnal támadja e5-öt — 2...Nc6 után 3.e3 + 4.Bb5! átköti a védőt, 5.Na3–c4! vagy 5.f4!! pedig szétrobbantja a centrumot!",
      "Szolid pozíciós hangulatban 3.c4! Angol–Larsen hibridre válthatsz — többlettempós Sün-szerkezet aktív b2 futóval.",
      "1...d5 ellen választhatsz a klasszikus 3.e3 + Bb5+ (Fordított Nimzo/Vezérindiai) vagy az agresszív 3.f4! Larsen–Bird között!",
      "Sötét ...Nf6 + ...g6 fianchettója ellen azonnal üss 3.Bxf6! exf6 4.c4!-gyel — örökre megnyered a d5 mezőt!",
      "A b2 futó az egész játszma sztárja: nyisd meg előtte a nagy átlót f4-gyel vagy d4-gyel!",
    ],
    commonTrapsHu: [
      "Csapda, amit mi állítunk: 1.b3 e5 2.Bb2 Nc6 3.e3 d5 4.Bb5 Bd6 5.f4! exf4?? 6.Bxg7! (6...Qh4+ 7.Kf1!) tisztán elnyeri a h8 bástyát!",
      "Csapda, amit kerülj el: 5.f4 Qh4+ 6.g3 Qe7 után SOHA ne üss 7.fxe5?-öt, mert 7...Bxe5 8.Bxe5 Qxe5! kettős támadással elviszi az a1 bástyádat — mindig 7.Nf3!.",
      "600–1000 Élő között 1...e5 2.Bb2 Bc5?? után azonnal vedd le 3.Bxe5!-tel az ingyen centrumgyalogot!",
    ],
    pawnStructureHu:
      "Három alapstruktúra: az e5 elleni f4! nagy-átlós roham (Bb2 + Bb5 + f4), az Angol–Larsen többlettempós Sün-fal (b3 + c4 + e3), és a 1...d5 elleni Fordított Nimzoindiai (Ne5 + f4!).",
    lines,
    pawnStructures,
    decisionQuizzes,
    modelGames,
    characteristicEndgames,
  };
}
