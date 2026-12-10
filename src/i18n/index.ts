// Språkstøtte: norsk på /, engelsk på /en/ med samme adresser ellers
// (/oppskrift/julehavregrøt ↔ /en/oppskrift/julehavregrøt).
//
// Tekster i menyer, knapper og etiketter ligger i `ui` under. Oppskrifts-
// innholdet oversettes i src/data/recipes.en.json (se utils/recipeContent.ts).
export const languages = { no: "Norsk", en: "English" } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = "no";

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split("/");
  return first === "en" ? "en" : "no";
}

/** Samme side på et annet språk: "/oppskrift/x" ↔ "/en/oppskrift/x" */
export function translatePath(pathname: string, lang: Lang): string {
  const withoutLang = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (lang === "no") return withoutLang;
  return withoutLang === "/" ? "/en/" : `/en${withoutLang}`;
}

/** Lenke innad på siden, på gjeldende språk: localize("/oppskrift/x", "en") */
export function localize(path: string, lang: Lang): string {
  return translatePath(path, lang);
}

export const ui = {
  no: {
    "site.description":
      "Foodstalker en matblogg laget av to matstalkere som blir inspirert av flinke kokker og deler sine favorittoppskrifter",
    "nav.home": "Til startsiden",
    "nav.bonus": "Bonus",
    "nav.about": "Om oss",
    "nav.menus": "Menyer",
    "nav.map": "Restaurantkart",
    "nav.switchLanguage": "English",
    "nav.switchLanguageLabel": "Switch to English",
    "category.hverdag": "Hverdag",
    "category.helg": "Helg",
    "category.søtt": "Søtt",
    "category.tilbehør": "Tilbehør",
    "category.turmat": "Turmat",
    "category.drikke": "Drikke",
    "recipe.ingredients": "Ingredienser",
    "recipe.portions": "Porsjoner:",
    "recipe.portionsShort": "porsjoner",
    "recipe.recipe": "Oppskriften",
    "recipe.equipment": "Utstyr",
    "recipe.tips": "Tips",
    "recipe.whoStalked": "Hvem har vi stalket?",
    "coffee.title": "Likte du oppskriften?",
    "coffee.text": "Foodstalker er gratis og uten reklame. Vil du støtte oss, kan du spandere en kaffe!",
    "coffee.button": "Spander en kaffe",
    "recipe.untranslated": "",
    "cooking.open": "👩🏼‍🍳 Kokkemodus",
    "cooking.wakeLock": "🔆 Skjermen holdes på mens kokkemodus er åpen",
    "cooking.reset": "Nullstill avkrysninger og porsjoner",
    "cooking.tabIngredients": "Ingredienser",
    "cooking.tabSteps": "Oppskrift",
    "units.label": "Vis mengder i",
    "units.original": "Oppskrift",
    "units.originalFull": "Som i oppskriften",
    "units.gram": "Gram",
    "units.volume": "dl",
    "units.volumeFull": "Desiliter",
    "home.latest": "Siste oppskrifter",
    "home.top5": "Topp 5",
    "home.explore": "Utforsk mer",
    "home.tagline": "Vi stalker flinke kokker og deler våre favorittoppskrifter",
    "footer.madeWith": "Made with",
    "footer.from": "from Pete&Cecilie",
    "time.minutes": "min",
    "time.hour": "time",
    "time.hours": "timer",
    "difficulty.easy": "Enkel",
    "difficulty.medium": "Middels",
    "difficulty.hard": "Vanskelig",
  },
  en: {
    "site.description":
      "Foodstalker is a food blog by two food stalkers who get inspired by talented chefs and share their favourite recipes",
    "nav.home": "To the front page",
    "nav.bonus": "Bonus",
    "nav.about": "About us",
    "nav.menus": "Menus",
    "nav.map": "Restaurant map",
    "nav.switchLanguage": "Norsk",
    "nav.switchLanguageLabel": "Bytt til norsk",
    "category.hverdag": "Everyday",
    "category.helg": "Weekend",
    "category.søtt": "Sweet",
    "category.tilbehør": "Sides",
    "category.turmat": "Outdoor",
    "category.drikke": "Drinks",
    "recipe.ingredients": "Ingredients",
    "recipe.portions": "Servings:",
    "recipe.portionsShort": "servings",
    "recipe.recipe": "Method",
    "recipe.equipment": "Equipment",
    "recipe.tips": "Tips",
    "recipe.whoStalked": "Who did we stalk?",
    "coffee.title": "Enjoyed the recipe?",
    "coffee.text": "Foodstalker is free and ad-free. If you'd like to support us, you can buy us a coffee!",
    "coffee.button": "Buy us a coffee",
    "recipe.untranslated":
      "This recipe hasn't been translated yet, so it's shown in Norwegian.",
    "cooking.open": "👩🏼‍🍳 Cooking mode",
    "cooking.wakeLock": "🔆 The screen stays on while cooking mode is open",
    "cooking.reset": "Reset ticks and servings",
    "cooking.tabIngredients": "Ingredients",
    "cooking.tabSteps": "Method",
    "units.label": "Show amounts in",
    "units.original": "Recipe",
    "units.originalFull": "As in the recipe",
    "units.gram": "Grams",
    "units.volume": "ml",
    "units.volumeFull": "Millilitres",
    "home.latest": "Latest recipes",
    "home.top5": "Top 5",
    "home.explore": "Explore more",
    "home.tagline": "We stalk talented chefs and share our favourite recipes",
    "footer.madeWith": "Made with",
    "footer.from": "from Pete&Cecilie",
    "time.minutes": "min",
    "time.hour": "hour",
    "time.hours": "hours",
    "difficulty.easy": "Easy",
    "difficulty.medium": "Medium",
    "difficulty.hard": "Hard",
  },
} as const;

export type UiKey = keyof (typeof ui)["no"];

export function t(lang: Lang, key: UiKey): string {
  return ui[lang][key] ?? ui.no[key];
}

export function useTranslations(lang: Lang) {
  return (key: UiKey) => t(lang, key);
}
