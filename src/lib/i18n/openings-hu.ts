import type { OpeningCourse } from "@/types/chess";
import type { Locale } from "@/lib/i18n/dictionary";

const OPENING_HU_META: Record<
  string,
  { name: string; tagline: string; category?: string }
> = {
  "italian-game": {
    name: "Olasz megnyitás",
    tagline: "Klasszikus centrumjáték és közvetlen f7-támadás 600-tól 2200+ Elóig.",
  },
  "vienna-game": {
    name: "Bécsi játék és Bécsi csel",
    tagline: "Agresszív 1.e4 fegyver: 2.Hc3 után pusztító f4-gyel nyitod meg az f-vonalat.",
  },
  "ruy-lopez": {
    name: "Spanyol megnyitás (Ruy Lopez)",
    tagline: "A megnyitások királya — mély stratégiai nyomás sötét centrumára és 4-3-as végjáték.",
  },
  "scotch-game": {
    name: "Skót megnyitás és Skót csel",
    tagline: "Kaszparov fegyvere: már a 3. lépésben felrobbantja a centrumot aktív tisztjátékkal.",
  },
  "kings-gambit": {
    name: "Királycsel",
    tagline: "Romantikus támadósakk: áldozd fel az f-gyalogot nyílt f-vonalért és elsöprő támadásért.",
  },
  "evans-gambit": {
    name: "Evans-csel",
    tagline: "4.b4!! — tereld el a futót és építs megállíthatatlan centrumot tempónyerésekkel.",
  },
  "danish-gambit": {
    name: "Dán csel",
    tagline: "Két gyalog áldozata az első 4 lépésben két gyilkos futópárért.",
  },
  "four-knights": {
    name: "Négyhuszáros játék",
    tagline: "Stabil fejlődés rejtett taktikai ütőerővel (4.d4 Skót négyhuszáros).",
  },
  "ponziani-opening": {
    name: "Ponziani megnyitás",
    tagline: "Meglepetés-fegyver 3.c3-mal és villámgyors d4-d5 csapdákkal.",
  },
  "bishops-opening": {
    name: "Futójáték",
    tagline: "Kikerüli az orosz védelmet és éles Urusov-támadásba vagy Bécsibe vezet.",
  },
  "sicilian-alapin": {
    name: "Szicíliai Alapin (2.c3)",
    tagline: "Egyetlen lépéssel kiiktatja az összes éles szicíliai elméletet és teljes d4+e4 centrumot épít.",
  },
  "smith-morra-gambit": {
    name: "Smith-Morra csel",
    tagline: "Gyalogáldozat a 3. lépésben nyílt c- és d-vonalért és villámgyors támadásért.",
  },
  "grand-prix-attack": {
    name: "Grand Prix támadás",
    tagline: "Könnyen tanulható királyszárnyi mattrendszer a szicíliai ellen (Hc3, f4, Vh4).",
  },
  "closed-sicilian": {
    name: "Zárt szicíliai",
    tagline: "Nyugodt pozíciós g3-Fg2 felállás fokozatos királyszárnyi nyomással.",
  },
  "anti-french-advance": {
    name: "Francia ellen — Előretolásos (3.e5)",
    tagline: "Térfölény 3.e5-tel, bezárva sötét c8-as futóját.",
  },
  "anti-caro-kann": {
    name: "Caro-Kann ellen — Tal-támadás & Kéthuszáros",
    tagline: "Aktív térfölény és éles 4.h4! támadás a szolid Caro-Kann ellen.",
  },
  "london-system": {
    name: "Londoni rendszer",
    tagline: "Atombiztos gyalogpiramis (c3-d4-e3), erős e5-ös támaszpont és királyszárnyi támadás.",
  },
  "jobava-london": {
    name: "Jobava London",
    tagline: "Agresszív 2.Hc3 + 3.Ff4 rendszer azonnali Hb5-c7 villafenyegetéssel.",
  },
  "queens-gambit": {
    name: "Vezércsel",
    tagline: "Az 1.d4 koronagyémántja: teljes centrális uralom és Carlsbad kisebbségi támadás.",
  },
  "catalan-opening": {
    name: "Katalán megnyitás",
    tagline: "Magnus Carlsen kedvenc 1.d4-es szorítása a h1-a8 átlót uraló Fg2 futóval.",
  },
  "trompowsky-attack": {
    name: "Trompowsky támadás",
    tagline: "1.d4 Hf6 2.Fg5! — rögtön a 2. lépésben szétzilálja az indiai védelmeket.",
  },
  "colle-system": {
    name: "Colle-Zukertort rendszer",
    tagline: "Kompakt d4-e3 felállás hirtelen királyszárnyi futópáros áttöréssel.",
  },
  "english-opening": {
    name: "Angol megnyitás (1.c4)",
    tagline: "Fordított szicíliai plusz tempóval — urald a d5 mezőt és a hosszú átlót.",
  },
  "reti-opening": {
    name: "Réti megnyitás (1.Hf3)",
    tagline: "Hipermodern rugalmasság: szárnyról bontod le az ellenfél centrumát.",
  },
  "birds-opening": {
    name: "Bird megnyitás (1.f4)",
    tagline: "Fordított holland rendszer azonnali e5-kontrollal már az 1. lépéstől.",
  },
  "nimzowitsch-larsen": {
    name: "Nimzowitsch-Larsen támadás (1.b3)",
    tagline: "A 2. lépésben Fb2-re kerülő mesterlövész futó — Nakamura és Carlsen kedvence.",
  },
  "caro-kann-defense": {
    name: "Caro-Kann védelem",
    tagline: "A #1 ajánlott 1.e4 elleni védelem 600-tól 2000+ Elóig: stabil, csapdabiztos és erős végjátékban.",
  },
  "scandinavian-defense": {
    name: "Skandináv védelem",
    tagline: "Azonnali centrumharc 1...d5-tel — kikerüli az Olaszt, Bécsit, Spanyolt és Skótot egyszerre.",
  },
  "french-defense": {
    name: "Francia védelem",
    tagline: "Ellentámadó sakk: engedd előre világos centrumát, majd rombold szét ...c5-tel és ...f6-tal.",
  },
  "sicilian-dragon": {
    name: "Szicíliai Sárkány",
    tagline: "Tüzet okádó Fg7 futó és kíméletlen vezérszárnyi ellentámadás a c-vonalon.",
  },
  "sicilian-accelerated-dragon": {
    name: "Szicíliai védelem — Gyorsított Sárkány",
    tagline: "A teljes Sárkány tűzerő a Jugoszláv támadás kikerülésével és egyetlen lépéses ...d5! ütéssel.",
  },
  "sicilian-najdorf": {
    name: "Szicíliai Najdorf",
    tagline: "Fischer és Kaszparov harcias csúcsfegyvere 5...a6-tal győzelemre sötéttel.",
  },
  "sicilian-kan": {
    name: "Szicíliai Kan / Tajmanov",
    tagline: "Rugalmas, kevés elméletet igénylő szicíliai Sündisznó-szerkezettel.",
  },
  "petrovs-defense": {
    name: "Orosz (Petrov) védelem",
    tagline: "Azonnali ellentámadás e4 ellen a 2. lépésben — egy aranyszabály: 3...d6! előbb!",
  },
  "pirc-modern-defense": {
    name: "Pirc és Modern védelem",
    tagline: "Univerzális ...d6/...Hf6/...g6/...Fg7 rendszer világos nagy centrumának szétverésére.",
  },
  "alekhines-defense": {
    name: "Aljechin-védelem",
    tagline: "Csalogasd előre világos gyalogjait 1...Hf6-tal, majd szedd darabokra a túltolt centrumot.",
  },
  "stafford-gambit": {
    name: "Stafford-csel",
    tagline: "Éles rapid és villám csapdagép azonnali f2-támadással.",
  },
  "kings-indian-defense": {
    name: "Királyindiai védelem (KID)",
    tagline: "Univerzális fegyver 1.d4, 1.c4 és 1.Hf3 ellen: zárt centrumban megállíthatatlan ...f5-f4 roham.",
  },
  "queens-gambit-declined": {
    name: "Elhárított vezércsel (QGD)",
    tagline: "A sakktörténelem legmegbízhatóbb klasszikus erődje 1.d4 ellen.",
  },
  "slav-defense": {
    name: "Szláv védelem",
    tagline: "A Caro-Kann testvére 1.d4 ellen: ...c6 védi d5-öt és szabadon hagyja a c8 futót.",
  },
  "nimzo-indian-defense": {
    name: "Nimzo-indiai védelem",
    tagline: "3...Fb4! kötés azonnali e4-kontrollal és tartós duplagylagok kialakításával.",
  },
  "grunfeld-defense": {
    name: "Grünfeld-védelem",
    tagline: "Add át a centrumot a 4. lépésben, majd robbantsd szét ...Fg7-tel és ...c5-tel.",
  },
  "dutch-defense": {
    name: "Holland védelem (Leningrádi & Kőfal)",
    tagline: "Harcias 1...f5 válasz 1.d4-re királyszárnyi támadó tervekkel.",
  },
  "benoni-benko": {
    name: "Benoni és Benkő-csel",
    tagline: "3...b5! pozíciós gyalogáldozat tartós a- és b-vonali végjáték-nyomásért.",
  },
  "englund-gambit-refutation": {
    name: "Englund-csel cáfolata (1.d4 e5?!)",
    tagline: "Többé nem esel bele a 4...Vb4+ csapdába — a 6.Hc3!! cáfolattal simán nyersz.",
  },
  "two-knights-e5-defense": {
    name: "1...e5 Klasszikus Védelem (Olasz, Három Huszár & Bécsi ellen)",
    tagline: "Teljes sötét fegyvertár a Giuoco Piano, Fried Liver, Három Huszár, Futónyitás és Bécsi ellen.",
  },
  "anti-flank-irregular": {
    name: "Szélnyitások & Rendhagyó Rendszerek ellen (1.e3, 1.g3, London)",
    tagline: "Zúzd szét a Van't Kruijs (1.e3), Magyar (1.g3), Zukertort, London és QGD Marshall csapdákat!",
  },
};

const CATEGORY_HU: Record<string, string> = {
  "White 1.e4": "Világos 1.e4",
  "White 1.e4 Gambits": "Világos 1.e4 Cselek",
  "White Anti-Defenses": "Világos Anti-védelmek",
  "White 1.d4 & Flank": "Világos 1.d4 & Szárny",
  "Black vs 1.e4": "Sötét 1.e4 ellen",
  "Black vs 1.d4": "Sötét 1.d4 ellen",
};

const STYLE_HU: Record<string, string> = {
  "Beginner Friendly": "Kezdőbarát",
  Solid: "Szolid",
  Aggressive: "Agresszív",
  Gambit: "Csel",
  System: "Rendszer",
  Sharp: "Éles",
  Positional: "Pozíciós",
};

export function localizeCourseMeta(course: OpeningCourse, locale: Locale) {
  if (locale === "en") {
    return {
      name: course.name,
      tagline: course.tagline,
      category: course.category,
      styles: course.style as string[],
    };
  }
  const hu = OPENING_HU_META[course.slug];
  return {
    name: hu?.name ?? course.name,
    tagline: hu?.tagline ?? course.tagline,
    category: CATEGORY_HU[course.category] ?? course.category,
    styles: course.style.map((s) => STYLE_HU[s] ?? s),
  };
}

export function localizeCategory(cat: string, locale: Locale): string {
  return locale === "hu" ? CATEGORY_HU[cat] ?? cat : cat;
}

export function localizeStyle(style: string, locale: Locale): string {
  return locale === "hu" ? STYLE_HU[style] ?? style : style;
}
