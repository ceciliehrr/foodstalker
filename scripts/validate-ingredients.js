// Sjekker ingrediensene i src/data/recipes.json mot reglene i
// .claude/skills/oppskrift/SKILL.md («Ingrediensregler»).
//
//   node scripts/validate-ingredients.js           → skriver advarsler, stopper aldri bygget
//   node scripts/validate-ingredients.js --strict  → avslutter med feil hvis noe brytes
//
// Kjøres automatisk før `npm run build` (prebuild). Når alt er ryddet kan prebuild
// byttes til --strict, så nye oppskrifter ikke kan bryte reglene.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const recipes = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/recipes.json"), "utf8")
);
const strict = process.argv.includes("--strict");

// Fast liste med enheter. Kjøkkenmål er lov, med entall og flertall.
const UNITS = [
  "g", "kg", "dl", "l", "cl", "ss", "ts", "krm", "stk", "fedd", "m",
  "pakke", "pakker", "pose", "poser", "boks", "bokser", "beger", "glass",
  "flaske", "flasker", "oppskrift",
  "neve", "never", "klype", "klyper", "dryss", "skvis", "klunk", "klunker",
  "kvast", "kvaster", "bunt", "bunter", "skive", "skiver",
  "håndfull", "håndfuller", "kurv", "kurver", "blad", "blader",
  "stilk", "stilker", "remse", "remser", "plate", "plater",
  "dråpe", "dråper", "tommel",
];
const NUMBER = String.raw`\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?`;
const QUANTITY = new RegExp(`^(?:ca\\. )?${NUMBER} (?:${UNITS.join("|")})$`);

// Ord om hva man gjør hjemme hører hjemme i details, ikke fremst i navnet.
const PREP = /^(finhakket|grovhakket|hakket|finsnittet|finrevet|revet|knust|knuste|kaldt|kalde|kald|romtemperert|rista|ristet|kokt|smeltet)\s/i;
const PREP_PRODUCTS = new Set(["knuste tomater", "revet ost"]);
// To varer på én linje
const MULTI = /\s(og|eller|og\/eller)\s|\//i;

const stripHtml = (s = "") => s.replace(/<[^>]*>/g, "").trim();

const problems = [];
for (const recipe of recipes) {
  for (const group of recipe.ingredients ?? []) {
    for (const ing of group.ingredients ?? []) {
      const q = (ing.quantity ?? "").trim();
      const name = stripHtml(ing.name);
      const where = `${recipe.id}: «${q} ${name}»`;

      if (!q) problems.push([where, "tom mengde – bruk tall + enhet, «ca.» eller «smak til»"]);
      else if (q !== "smak til" && !QUANTITY.test(q))
        problems.push([where, `mengden «${q}» følger ikke reglene (tall + enhet fra lista, «ca.» + tall, eller «smak til»)`]);

      if (MULTI.test(name))
        problems.push([where, "flere varer på én linje – del opp, eller flytt alternativet til details"]);

      if (PREP.test(name) && !PREP_PRODUCTS.has(name.toLowerCase()))
        problems.push([where, `«${name.split(" ")[0]}» er noe man gjør hjemme – flytt til details`]);
    }
  }
}

if (problems.length === 0) {
  console.log("✓ Ingrediensene følger reglene.");
} else {
  const label = strict ? "FEIL" : "Advarsel";
  console.log(`${label}: ${problems.length} ingredienser bryter reglene (se oppskrift-skillen):`);
  for (const [where, msg] of problems) console.log(`  - ${where}: ${msg}`);
  if (strict) process.exit(1);
}
