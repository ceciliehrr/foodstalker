// Lager Pinterest-bilder (1000 × 1500) for oppskriftene, på norsk og engelsk.
// Målet er klikk til foodstalker.no: pinen skal vekke lyst, ikke gi hele oppskriften.
// Design: hovedbildet øverst; nederst tittel, beskrivelsen som lokkelinje, fakta
// (tid · antall ingredienser · vanskelighetsgrad) og logoen.
//
//   npm run pins                      # alle oppskrifter, begge språk
//   npm run pins -- parmesankrem pavlova
//   npm run pins -- --lang=en parmesankrem
//
// Bildene havner i pins/<språk>/<id>.jpg (gitignorert).
import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

// Sharp på macOS bruker bare installerte skrifter (ikke fontfile), så vi bruker
// Menlo – Macens egen kodeskrift, som ligner sidens Fira Code.
const FONT = "Menlo";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
import sharp from "sharp";
const LOGO = path.join(ROOT, "src/assets/logo/logo-pink.png");
const OUT = path.join(ROOT, "pins");

const W = 1000, H = 1500, PAD = 64, LOGO_SIZE = 88;
const COLORS = { band: "#fdf8e8", title: "#b04c6a", meta: "#40595a", line: "#bed5ae" };

// Gjenbruk sidens egen kode for vanskelighetsgrad, tekster og oversettelse
// (TypeScript – bygges i minnet med esbuild).
async function loadSiteCode() {
  const result = await build({
    stdin: {
      contents: `
        export { calculateDifficulty } from "./src/utils/recipeDifficulty.ts";
        export { t } from "./src/i18n/index.ts";
        export { getRecipeContent } from "./src/utils/recipeContent.ts";`,
      resolveDir: ROOT,
      loader: "ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    loader: { ".json": "json" },
    logLevel: "silent",
  });
  const code = result.outputFiles[0].text;
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const stripTags = (s) => String(s).replace(/<[^>]*>/g, "");

// Tid i minutter. Tekst («hele da'n») og tall under 5 (trolig timer, se
// recipes.json) hoppes over – da viser pinen bare vanskelighetsgrad.
function formatTime(minutes, lang, t) {
  if (typeof minutes !== "number" || minutes < 5) return "";
  if (minutes < 60) return `${minutes} ${t(lang, "time.minutes")}`;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const hours = `${h} ${t(lang, h === 1 ? "time.hour" : "time.hours")}`;
  return m ? `${hours} ${m} ${t(lang, "time.minutes")}` : hours;
}

// Tekst som bilde. Krymper skriften til teksten får plass.
async function textImage(text, { size, color, weight = "bold", width, maxHeight }) {
  for (let s = size; s >= 28; s -= 4) {
    const img = sharp({
      text: {
        text: `<span foreground="${color}">${esc(text)}</span>`,
        font: `${FONT} ${weight === "bold" ? "Bold" : "Regular"} ${s}`,
        width,
        rgba: true,
        spacing: Math.round(s * 0.05),
        dpi: 72,
      },
    });
    const { height } = await img.metadata();
    if (!maxHeight || height <= maxHeight) return { input: await img.png().toBuffer(), height };
  }
  throw new Error(`Får ikke plass til teksten: ${text}`);
}

// Noen adresser i recipes.json er allerede URL-kodet (%C3%A6), andre har æøå
// rått – dekod først så de ikke blir kodet to ganger.
async function fetchImage(url) {
  const href = encodeURI(decodeURI(url));
  let status;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1500 * attempt));
    const res = await fetch(href);
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    status = res.status;
  }
  throw new Error(`${status} ${url}`);
}

const L = (lang, no, en) => (lang === "en" ? en : no);

// Antall ingredienser, uten «smak til» (salt, pepper o.l.)
const countIngredients = (recipe) =>
  recipe.ingredients.reduce(
    (n, g) => n + g.ingredients.filter((i) => i.quantity && i.quantity !== "smak til").length,
    0
  );

function facts(recipe, lang, site) {
  const n = countIngredients(recipe);
  const level = site.calculateDifficulty(recipe).level;
  return [
    formatTime(recipe.time, lang, site.t),
    // Få ingredienser lokker; mange skremmer – vis bare når det er 8 eller færre
    n && n <= 8 ? `${n} ${L(lang, "ingredienser", n === 1 ? "ingredient" : "ingredients")}` : "",
    site.t(lang, `difficulty.${level}`),
  ]
    .filter(Boolean)
    .join("  ·  ");
}

async function photo(url, width, height) {
  return sharp(await fetchImage(url))
    .rotate()
    .resize(width, height, { fit: "cover", position: sharp.strategy.attention })
    .toBuffer();
}

const logoImg = () => sharp(LOGO).resize(LOGO_SIZE, LOGO_SIZE).toBuffer();
const bar = (width, height, background) => ({ create: { width, height, channels: 3, background } });

// Hovedbilde, og nederst tittel + lokkelinje + fakta + logo
async function makePin(recipe, lang, site) {
  const post = site.getRecipeContent(recipe, lang);
  const textW = W - 2 * PAD;
  const titleImg = await textImage(stripTags(post.title).toUpperCase(), {
    size: 68, color: COLORS.title, width: textW, maxHeight: 250,
  });
  const hookImg = await textImage(stripTags(post.description).trim(), {
    size: 34, color: COLORS.meta, weight: "normal", width: textW, maxHeight: 170,
  });
  const factsImg = await textImage(facts(recipe, lang, site), {
    size: 30, color: COLORS.title, width: textW,
  });
  const siteImg = await textImage("foodstalker.no", { size: 30, color: COLORS.meta, width: 500 });

  const LINE = 8, GAP_TOP = 48, GAP = 18, GAP_FOOTER = 36;
  const bandH = LINE + GAP_TOP + titleImg.height + GAP + hookImg.height + GAP +
    factsImg.height + GAP_FOOTER + LOGO_SIZE + PAD;
  const photoH = H - bandH;
  let y = photoH + LINE + GAP_TOP;
  const layers = [
    { input: await photo(recipe.imageurl, W, photoH), top: 0, left: 0 },
    { input: bar(W, LINE, COLORS.line), top: photoH, left: 0 },
    { input: titleImg.input, top: y, left: PAD },
    { input: hookImg.input, top: (y += titleImg.height + GAP), left: PAD },
    { input: factsImg.input, top: (y += hookImg.height + GAP), left: PAD },
  ];
  const footerY = H - PAD - LOGO_SIZE;
  layers.push(
    { input: await logoImg(), top: footerY, left: PAD },
    { input: siteImg.input, top: (footerY + (LOGO_SIZE - siteImg.height) / 2) | 0, left: PAD + LOGO_SIZE + 20 }
  );
  return sharp({ create: { width: W, height: H, channels: 3, background: COLORS.band } })
    .composite(layers)
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

async function main() {
  const args = process.argv.slice(2);
  const langArg = args.find((a) => a.startsWith("--lang="));
  const langs = langArg ? langArg.slice(7).split(",") : ["no", "en"];
  const ids = args.filter((a) => !a.startsWith("--"));

  const recipes = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/recipes.json"), "utf8"));
  const chosen = ids.length ? recipes.filter((r) => ids.includes(r.id)) : recipes;
  const missing = ids.filter((id) => !recipes.some((r) => r.id === id));
  if (missing.length) console.warn("Fant ikke:", missing.join(", "));

  const site = await loadSiteCode();
  let ok = 0, failed = 0;
  for (const lang of langs) {
    const dir = path.join(OUT, lang);
    await fs.mkdir(dir, { recursive: true });
    for (const recipe of chosen) {
      try {
        const buf = await makePin(recipe, lang, site);
        await fs.writeFile(path.join(dir, `${recipe.id}.jpg`), buf);
        ok++;
      } catch (e) {
        failed++;
        console.error(`✗ ${lang}/${recipe.id}: ${e.message}`);
      }
    }
  }
  console.log(`✓ ${ok} pins laget i pins/${failed ? `, ${failed} feilet` : ""}`);
}

main();
