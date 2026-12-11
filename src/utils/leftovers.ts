// «Fra rest til fest»: forslag til andre oppskrifter som bruker opp restene
// fra oppskriften du ser på. Regnes ut ved bygging (RecipeView.astro), så
// nettleseren slipper å laste hele recipes.json og Google ser lenkene.
//
// Matcher på norske ingrediensnavn, så forslagene er like på begge språk.

type Ingredient = { name?: string; quantity?: string };
type Recipe = { id: string; ingredients?: { ingredients?: Ingredient[] }[] };

// Beskrivende ord foran selve ingrediensen («frisk koriander» → «koriander»)
const DESCRIPTORS = new Set(
  `fersk ferske frisk friske tørr tørket tørkede hel hele hakket finhakket grovhakket
   finsnitta finsnittet fin fine grov grove flytende røkt kald kaldt varm stor store
   liten lite små økologisk økologiske god gode moden modne myk myke revet kokt kokte
   rå ren ekstra lett`.split(/\s+/)
);

// Basisvarer som ikke regnes som rester. Sammenlignes med siste ord og med
// slutten av sammensatte ord («havsalt», «rugmel», «chilipulver»), aldri som
// fritt søk inni ordet – «frisk» inneholder «ris», men er ikke ris.
const PANTRY = [
  "salt", "pepper", "sukker", "melis", "olje", "smør", "meierismør", "margarin", "mel",
  "maisenna", "natron", "bakepulver", "gjær", "vanilje", "vaniljesukker", "kanel", "nellik",
  "muskat", "kardemomme", "allehånde", "eddik", "honning", "sirup", "tomatpuré", "tomatpure",
  "ketchup", "majones", "sennep", "saus", "krydder", "krydderblanding", "pulver", "frø",
  "kanelstang", "kanelstenger", "vaniljestang", "laurbærblad", "laubærblad", "pepperkorn", "anis", "stjerneanis",
  "kraft", "buljong", "fond", "brød", "pasta", "ris", "nudler", "eggnudler", "vann",
  "isbiter", "is", "egg", "hvitløk", "hvitløksfedd", "hvitløkfedd", "fedd",
];

// Rester som passer sammen med noe annet: eggehviter blir til overs når du
// bruker eggeplommer, og omvendt. Nøklene er grunnformer (se stem()).
const COMPLEMENTS: Record<string, string> = { eggehvit: "eggeplomme", eggeplomm: "eggehvite" };

const words = (name: string) => name.split(/\s+/).filter(Boolean);

/** «2 <a>Friske</a> koriander, grovhakket (til pynt)» → «koriander» */
export function normalizeIngredient(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/,.*$/, "")
    .replace(/\s+(i|til|på|uten|med)\s.*$/, "") // «grønt eple i staver» → «grønt eple»
    .trim();
  const w = words(cleaned);
  while (w.length > 1 && DESCRIPTORS.has(w[0])) w.shift();
  return w.join(" ");
}

// Grunnform for sammenligning: siste ord, uten flertall («sitroner» → «sitron»)
function stem(name: string): string {
  const last = words(name).at(-1) ?? name;
  for (const suffix of ["ene", "er", "e"]) {
    if (last.length > suffix.length + 3 && last.endsWith(suffix)) return last.slice(0, -suffix.length);
  }
  return last;
}

export function isPantry(normalized: string): boolean {
  const last = words(normalized).at(-1) ?? "";
  if (!last) return true;
  // Boksvarer er ikke rester («hermetiske tomater»)
  if (/hermetisk|på boks|frossen|frosne|fryst/.test(normalized)) return true;
  return PANTRY.some((p) => last === p || (p.length >= 3 && last.endsWith(p)));
}

/** Samme rest? «kremfløte» ~ «fløte», «sitroner» ~ «sitron», «kyllingbryst» ~ «kylling» */
function sameIngredient(a: string, b: string): boolean {
  const sa = stem(a);
  const sb = stem(b);
  if (sa === sb) return true;
  // Sammensatte ord der forleddet bare er en variant: «kremfløte» er fløte,
  // «cherrytomat» er tomat – men «granateple» er ikke eple
  const variantOf = (whole: string, base: string) =>
    base.length >= 4 && whole.endsWith(base) && VARIANTS.includes(whole.slice(0, -base.length));
  if (variantOf(sb, sa) || variantOf(sa, sb)) return true;
  // … eller ingrediensen er første ledd i en del av den samme råvaren
  // («kyllingbryst», «sitronskall»), men ikke en annen ting («sitrongress»)
  const partOf = (whole: string, part: string) =>
    part.length >= 5 && whole.startsWith(part) && PARTS.includes(whole.slice(part.length));
  return partOf(sb, sa) || partOf(sa, sb);
}

// Forledd som bare er en variant av samme råvare
const VARIANTS = ["krem", "mat", "kaffe", "cherry", "cocktail", "plomme", "blad", "kruset", "mørk", "lys", "hvit", "rød", "gul", "grønn", "gresk"];

// Etterledd som betyr «en del av samme råvare»
const PARTS = ["saft", "skall", "skal", "bryst", "lår", "lårfilet", "filet", "kjøttdeig", "vinger", "biter", "skiver", "blader", "stilker"];

/** Restene en oppskrift gir: de ingrediensene som ikke er basisvarer */
function leftoversOf(recipe: Recipe): string[] {
  const out = new Set<string>();
  for (const group of recipe.ingredients ?? []) {
    for (const item of group.ingredients ?? []) {
      const n = normalizeIngredient(item.name ?? "");
      if (n && !isPantry(n)) out.add(n);
    }
  }
  return [...out];
}

export interface LeftoverMatch {
  /** Normalisert norsk navn fra oppskriften som foreslås */
  name: string;
  /** Plassering i den foreslåtte oppskriften – brukes for engelsk navn */
  group: number;
  item: number;
}

export interface LeftoverSuggestion<R> {
  recipe: R;
  matches: LeftoverMatch[];
}

export function leftoverSuggestions<R extends Recipe>(current: R, all: R[], limit = 5): LeftoverSuggestion<R>[] {
  const rest = leftoversOf(current);
  // Eggehviter i oppskriften → eggeplommer til overs (og omvendt)
  const wanted = [
    ...rest.filter((r) => !COMPLEMENTS[stem(r)]),
    ...rest.map((r) => COMPLEMENTS[stem(r)]).filter(Boolean),
  ];
  if (!wanted.length) return [];

  return all
    .filter((r) => r.id !== current.id)
    .map((recipe) => {
      const matches: LeftoverMatch[] = [];
      const seen = new Set<string>();
      (recipe.ingredients ?? []).forEach((group, g) =>
        (group.ingredients ?? []).forEach((item, i) => {
          const n = normalizeIngredient(item.name ?? "");
          const key = stem(n);
          if (!n || seen.has(key) || isPantry(n)) return;
          if (wanted.some((w) => sameIngredient(w, n))) {
            seen.add(key);
            matches.push({ name: n, group: g, item: i });
          }
        })
      );
      return { recipe, matches };
    })
    .filter((s) => s.matches.length > 0)
    .sort((a, b) => b.matches.length - a.matches.length)
    .slice(0, limit);
}
