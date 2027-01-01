// Slår sammen norsk oppskrift og engelsk oversettelse. Ligger i egen fil uten
// import av recipes.en.json, så Vue-komponenter kan bruke den uten å få hele
// oversettelsesfila i JavaScript-pakken (søket henter ferdig oversatte data fra /en/sok.json).
import type { Lang } from "../i18n";

type Item = { name?: string; details?: string };
export interface RecipeTranslation {
  title?: string;
  alt?: string;
  description?: string;
  longDescription?: string;
  tips?: string;
  steps?: { title?: string; description?: string; image?: { url?: string; alt?: string } }[];
  ingredients?: { title?: string; ingredients?: Item[] }[];
  equipment?: Item[];
  images?: { alt?: string }[];
  keywords?: string[];
  /** Bare når norsk tid er tekst («hele da'n») – tall vises likt på begge språk */
  time?: string;
}

const pick = <T,>(value: T | undefined, fallback: T): T =>
  value === undefined || value === "" ? fallback : value;

/**
 * Slår sammen norsk oppskrift og oversettelse. Brukes direkte i Vue-komponenter
 * som laster recipes.en.json selv (dynamisk, bare på engelske sider), så norske
 * besøkende slipper å laste ned oversettelsene.
 */
export function mergeTranslation(recipe: any, en: RecipeTranslation | undefined, lang: Lang) {
  if (!en) return { ...recipe, translated: lang === "no" };

  return {
    ...recipe,
    // Norsk original: vanskelighetsgrad og ingredienssøk regnes ut fra norsk tekst
    original: recipe,
    translated: true,
    title: pick(en.title, recipe.title),
    // «theasmaker og Cecilie» → «theasmaker and Cecilie»
    chef: (recipe.chef ?? "").replace(/ og /g, " and "),
    alt: pick(en.alt, recipe.alt),
    description: pick(en.description, recipe.description),
    longDescription: pick(en.longDescription, recipe.longDescription),
    tips: pick(en.tips, recipe.tips),
    keywords: pick(en.keywords, recipe.keywords),
    time: typeof recipe.time === "string" ? pick(en.time, recipe.time) : recipe.time,
    steps: (recipe.steps ?? []).map((step: any, i: number) => ({
      ...step,
      title: pick(en.steps?.[i]?.title, step.title),
      description: pick(en.steps?.[i]?.description, step.description),
      ...(step.image && {
        image: {
          ...step.image,
          // Egen url når illustrasjonen har tekst (f.eks. hjerte-en.svg)
          url: pick(en.steps?.[i]?.image?.url, step.image.url),
          alt: pick(en.steps?.[i]?.image?.alt, step.image.alt),
        },
      }),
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
