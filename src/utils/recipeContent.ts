// Oppskriftsinnhold på valgt språk. Norsk ligger i recipes.json; engelsk
// oversettelse i recipes.en.json, med samme id og samme rekkefølge på
// ingrediensgrupper, ingredienser, steg og bilder. Mengder, bilder, dato osv.
// hentes alltid fra den norske oppskriften – bare tekst oversettes.
// Mangler oversettelsen, vises norsk tekst og `translated` er false.
import translationsJson from "../data/recipes.en.json";
import type { Lang } from "../i18n";
import { mergeTranslation, type RecipeTranslation } from "./recipeMerge";

export type { RecipeTranslation };

const translations = translationsJson as Record<string, RecipeTranslation>;

export function hasTranslation(id: string): boolean {
  return Boolean(translations[id]);
}


export function getRecipeContent(recipe: any, lang: Lang) {
  return mergeTranslation(recipe, lang === "en" ? translations[recipe.id] : undefined, lang);
}

