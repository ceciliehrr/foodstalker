// Koblinger mellom oppskrifter, teknikker og grunnoppskrifter. Alt regnes ut ved
// bygg fra recipes.json, så nye oppskrifter kobles automatisk.
import recipes from "../data/recipes.json";
import { techniques } from "../config/techniques.js";

const recipeIds = new Set(recipes.map((r) => r.id));
const stripHtml = (s = "") => s.replace(/<[^>]*>/g, " ");
// Samme tekst som lenkingen ser: tittel og beskrivelse som egne setninger, så
// mønstre som krever setningsstart («Brun kjøttet») også treffer her.
const stepText = (step) =>
  [step.title, stripHtml(step.description)]
    .filter(Boolean)
    .join(". ")
    .trim();

function linkedIds(recipe) {
  const json = JSON.stringify(recipe);
  const ids = new Set();
  for (const m of json.matchAll(/\/oppskrift\/([^'"#?<>\s\\]+)/g)) {
    let id = m[1];
    try {
      id = decodeURIComponent(id);
    } catch {}
    id = id.replace(/\/+$/, "").replace(/[.,)]+$/, "");
    if (recipeIds.has(id) && id !== recipe.id) ids.add(id);
  }
  return ids;
}

// id -> oppskrifter som lenker til den
const backlinks = new Map();
for (const recipe of recipes) {
  for (const id of linkedIds(recipe)) {
    if (!backlinks.has(id)) backlinks.set(id, []);
    backlinks.get(id).push(recipe);
  }
}

export function getRecipe(id) {
  return recipes.find((r) => r.id === id);
}

/** Oppskrifter som lenker til denne (f.eks. «Brukes i» på kyllingkraft). */
export function getUsedIn(id) {
  return backlinks.get(id) ?? [];
}

/** Oppskrifter der minst ett steg bruker teknikken, nyeste først. */
export function getRecipesForTechnique(technique) {
  const also = new Set(technique.alsoRecipes ?? []);
  return recipes
    .filter(
      (r) =>
        also.has(r.id) ||
        (r.steps ?? []).some((s) => technique.match.test(stepText(s)))
    )
    // grunnoppskriften for teknikken først, så nyeste
    .sort(
      (a, b) =>
        also.has(b.id) - also.has(a.id) ||
        (b.date ?? "").localeCompare(a.date ?? "")
    );
}

/**
 * Legger inn lenke til teknikksiden første gang en teknikk nevnes i oppskriften.
 * Maks én teknikklenke per steg, så teksten ikke blir full av lenker.
 * Endrer bare tekst utenfor HTML-tagger og eksisterende <a>-lenker.
 */
export function linkTechniquesInSteps(steps = []) {
  const used = new Set();
  return steps.map((step) => {
    const parts = (step.description ?? "").split(/(<[^>]+>)/);
    let insideLink = false;
    let linked = false;
    const out = parts.map((part) => {
      if (part.startsWith("<")) {
        if (/^<a[\s>]/i.test(part)) insideLink = true;
        if (/^<\/a>/i.test(part)) insideLink = false;
        return part;
      }
      if (insideLink || linked) return part;
      for (const t of techniques) {
        if (used.has(t.slug)) continue;
        const m = part.match(t.match);
        if (!m) continue;
        used.add(t.slug);
        linked = true;
        const i = m.index;
        return (
          part.slice(0, i) +
          `<a class="fs-technique-link" href="/teknikker/${t.slug}" title="Hvorfor ${t.title.toLowerCase()}?">${m[0]}</a>` +
          part.slice(i + m[0].length)
        );
      }
      return part;
    });
    return { ...step, description: out.join("") };
  });
}
