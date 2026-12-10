// Laster de engelske oversettelsene bare når de trengs (dynamisk import), så
// norske sider ikke får ~500 KB ekstra JavaScript. Brukes av Vue-komponenter
// i nettleseren; Astro-sidene bruker getRecipeContent i recipeContent.ts.
import type { RecipeTranslation } from "./recipeMerge";

let cache: Promise<Record<string, RecipeTranslation>> | null = null;

export function loadTranslations(): Promise<Record<string, RecipeTranslation>> {
  cache ??= import("../data/recipes.en.json").then(
    (m) => (m.default ?? m) as Record<string, RecipeTranslation>
  );
  return cache;
}
