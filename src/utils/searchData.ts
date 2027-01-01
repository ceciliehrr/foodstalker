// Slank utgave av oppskriftene til søket på forsiden og kategorisidene.
// Bygges som /sok.json og /en/sok.json (src/pages/**/sok.json.ts), og hentes av
// SearchBar.vue først når den trengs. Da slipper besøkende å laste ned hele
// recipes.json (med tips, mengder og bilder) som JavaScript på hver side.
import recipes from "../data/recipes.json";
import type { Lang } from "../i18n";
import { getRecipeContent } from "./recipeContent";
import { calculateDifficulty } from "./recipeDifficulty";

/** Unike ord fra stegene – nok til søket, mye mindre enn hele teksten. */
function stepWords(steps: { description?: string }[] = []): string {
  const words = new Set<string>();
  for (const step of steps) {
    for (const word of (step.description ?? "").replace(/<[^>]*>/g, " ").toLowerCase().split(/[^\p{L}\p{N}-]+/u)) {
      if (word.length > 1) words.add(word);
    }
  }
  return [...words].join(" ");
}

export function buildSearchData(lang: Lang) {
  return recipes.map((recipe: any) => {
    const content = getRecipeContent(recipe, lang);
    return {
      id: recipe.id,
      title: content.title,
      category: recipe.category,
      imageurl: recipe.imageurl,
      description: content.description,
      longDescription: content.longDescription,
      keywords: content.keywords,
      // Ferdig utregnet (av norsk tekst), så nettleseren slipper teknikkanalysen
      difficulty: calculateDifficulty(recipe),
      ingredients: (content.ingredients ?? []).map((group: any) => ({
        ingredients: (group.ingredients ?? [])
          .filter((item: any) => item.name)
          .map((item: any) => ({ name: item.name })),
      })),
      steps: [{ description: stepWords(content.steps) }],
    };
  });
}
