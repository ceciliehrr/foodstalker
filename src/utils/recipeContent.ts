// Oppskriftsinnhold på valgt språk. Norsk ligger i recipes.json; engelsk
// oversettelse i recipes.en.json, med samme id og samme rekkefølge på
// ingrediensgrupper, ingredienser, steg og bilder. Mengder, bilder, dato osv.
// hentes alltid fra den norske oppskriften – bare tekst oversettes.
// Mangler oversettelsen, vises norsk tekst og `translated` er false.
import translationsJson from "../data/recipes.en.json";
import type { Lang } from "../i18n";

type Item = { name?: string; details?: string };
export interface RecipeTranslation {
  title?: string;
  alt?: string;
  description?: string;
  longDescription?: string;
  tips?: string;
  steps?: { title?: string; description?: string }[];
  ingredients?: { title?: string; ingredients?: Item[] }[];
  equipment?: Item[];
  images?: { alt?: string }[];
  keywords?: string[];
}

const translations = translationsJson as Record<string, RecipeTranslation>;

export function hasTranslation(id: string): boolean {
  return Boolean(translations[id]);
}

const pick = <T,>(value: T | undefined, fallback: T): T =>
  value === undefined || value === "" ? fallback : value;

export function getRecipeContent(recipe: any, lang: Lang) {
  const en = lang === "en" ? translations[recipe.id] : undefined;
  if (!en) return { ...recipe, translated: lang === "no" };

  return {
    ...recipe,
    translated: true,
    title: pick(en.title, recipe.title),
    // «theasmaker og Cecilie» → «theasmaker and Cecilie»
    chef: (recipe.chef ?? "").replace(/ og /g, " and "),
    alt: pick(en.alt, recipe.alt),
    description: pick(en.description, recipe.description),
    longDescription: pick(en.longDescription, recipe.longDescription),
    tips: pick(en.tips, recipe.tips),
    keywords: pick(en.keywords, recipe.keywords),
    steps: (recipe.steps ?? []).map((step: any, i: number) => ({
      ...step,
      title: pick(en.steps?.[i]?.title, step.title),
      description: pick(en.steps?.[i]?.description, step.description),
    })),
    ingredients: (recipe.ingredients ?? []).map((group: any, gi: number) => ({
      ...group,
      title: pick(en.ingredients?.[gi]?.title, group.title),
      ingredients: (group.ingredients ?? []).map((item: any, ii: number) => {
        const t = en.ingredients?.[gi]?.ingredients?.[ii];
        return {
          ...item,
          // Norsk navn beholdes for gram/volum-omregningen (tabellen er på norsk)
          nameNo: item.name,
          name: pick(t?.name, item.name),
          details: pick(t?.details, item.details),
        };
      }),
    })),
    equipment: (recipe.equipment ?? []).map((item: any, i: number) => ({
      ...item,
      name: pick(en.equipment?.[i]?.name, item.name),
      details: pick(en.equipment?.[i]?.details, item.details),
    })),
    images: (recipe.images ?? []).map((image: any, i: number) => ({
      ...image,
      alt: pick(en.images?.[i]?.alt, image.alt),
    })),
  };
}
