// Lager en CSV-fil for Pinterests «bulk create» med pins som publiseres av
// Pinterest selv på faste dager (standard: tirsdag, torsdag og søndag kl. 19).
//
//   npm run pins:schedule                       # 4 uker fra i morgen
//   npm run pins:schedule -- --weeks=6 --start=2027-01-05
//
// Ekstra tema-runde (f.eks. jul) på dagene som ikke er i bruk, to pins per dag:
//   npm run pins:schedule -- --keywords=jul,julebakst --days=1,3,5,6 --per-day=2 \
//     --start=2026-12-12 --end=2026-12-31 --name=jul
//
// Bildene må først ligge på Bunny under pinterest/<språk>/<id>.jpg (fra npm run pins).
// Fila havner i pins/pinterest-<startdato>.csv. Last den opp på Pinterest:
// Opprett (+) → Opprett pins i bulk / «Bulk create Pins» → last opp CSV.
//
// Hvilke pins som allerede er planlagt, leses fra tidligere CSV-filer i pins/,
// så neste fil fortsetter der forrige slapp. Slett en CSV for å planlegge på nytt.
//
// Rekkefølge: oppskrifter som passer sesongen først (Pinterest-brukere planlegger
// noen uker fram), så de mest besøkte (Plausible), så de nyeste. Norsk og engelsk
// annenhver gang. Drikke tas ikke med – alkoholloven forbyr reklame for alkohol.
import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "pins");
const MEDIA_BASE = "https://foodstalker.b-cdn.net/pinterest";
const SITE = "https://foodstalker.no";

const DAYS = [2, 4, 0]; // tirsdag, torsdag, søndag
const HOUR_UTC = 18; // 19 norsk vintertid, 20 sommertid

const BOARDS = {
  no: { hverdag: "Hverdagsmiddag", helg: "Helgemat", søtt: "Søtt og bakst", tilbehør: "Tilbehør og sauser", turmat: "Turmat" },
  en: { hverdag: "Weeknight dinners", helg: "Weekend cooking", søtt: "Sweets and baking", tilbehør: "Sides and sauces", turmat: "Camping food" },
};

// Måned (1–12), to uker etter publisering → nøkkelord som passer sesongen litt fram i tid
const SEASON = {
  1: ["vinter", "suppe", "gryte"], 2: ["easter", "vinter"], 3: ["easter", "vår"],
  4: ["17.mai", "vår", "easter"], 5: ["17.mai", "sommer", "grill", "grillmat"],
  6: ["sommer", "grill", "grillmat", "grilltilbehør"], 7: ["sommer", "grill", "grillmat"],
  8: ["høst", "sommer"], 9: ["høst"], 10: ["høst", "jul"], 11: ["jul", "julebakst"], 12: ["jul", "julebakst"],
};

const CTA = { no: "Hele oppskriften på foodstalker.no", en: "Full recipe at foodstalker.no" };

async function loadSiteCode() {
  const result = await build({
    stdin: { contents: `export { getRecipeContent } from "./src/utils/recipeContent.ts";`, resolveDir: ROOT, loader: "ts" },
    bundle: true, format: "esm", platform: "node", write: false, logLevel: "silent",
  });
  return import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].text).toString("base64"));
}

// Besøk siste 12 måneder per oppskrift (norsk + engelsk side), fra Plausible
async function popularity() {
  try {
    process.loadEnvFile(path.join(ROOT, ".env"));
  } catch {}
  const key = process.env.VITE_PLAUSIBLE_API_KEY;
  if (!key) return new Map();
  const res = await fetch(
    "https://plausible.io/api/v1/stats/breakdown?site_id=foodstalker.no&period=12mo&property=event:page&limit=1000",
    { headers: { Authorization: `Bearer ${key}` } }
  );
  if (!res.ok) return new Map();
  const visits = new Map();
  for (const row of (await res.json()).results ?? []) {
    const m = decodeURI(row.page).match(/^(?:\/en)?\/oppskrift\/([^/]+)\/?$/);
    if (m) visits.set(m[1].normalize("NFC"), (visits.get(m[1].normalize("NFC")) ?? 0) + row.visitors);
  }
  return visits;
}

const strip = (s = "") => String(s).replace(/<[^>]*>/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim();

function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–-]$/, "") + " …";
}

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const mediaUrl = (lang, id) => `${MEDIA_BASE}/${lang}/${encodeURIComponent(id)}.jpg`;

async function alreadyScheduled() {
  const done = new Set();
  let last = null;
  for (const f of (await fs.readdir(OUT).catch(() => [])).filter((f) => /^pinterest-.*\.csv$/.test(f))) {
    const text = await fs.readFile(path.join(OUT, f), "utf8");
    for (const m of text.matchAll(/"(https:\/\/foodstalker\.b-cdn\.net\/pinterest\/[^"]+)"/g)) done.add(m[1]);
    for (const m of text.matchAll(/"(\d{4}-\d{2}-\d{2})T/g)) if (!last || m[1] > last) last = m[1];
  }
  return { done, last };
}

// Publiseringstidspunkt: valgte ukedager, én pin kl. 19 eller to (kl. 12 og 19)
function slots(start, end, days, perDay) {
  const hours = perDay >= 2 ? [HOUR_UTC - 7, HOUR_UTC] : [HOUR_UTC];
  const out = [];
  for (const d = new Date(start + "T00:00:00Z"); d < end; d.setUTCDate(d.getUTCDate() + 1)) {
    if (!days.includes(d.getUTCDay())) continue;
    for (const h of hours) out.push(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h)));
  }
  return out;
}

async function main() {
  const args = Object.fromEntries(
    process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("="))
  );
  const weeks = Number(args.weeks ?? 4);
  const { done, last } = await alreadyScheduled();
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  // Fortsett dagen etter siste planlagte pin, ellers fra i morgen
  const afterLast = last ? new Date(new Date(last + "T00:00:00Z").getTime() + 864e5).toISOString().slice(0, 10) : null;
  const start = args.start ?? (afterLast && afterLast > tomorrow ? afterLast : tomorrow);

  const only = args.keywords?.split(",");
  const recipes = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/recipes.json"), "utf8"))
    .filter((r) => BOARDS.no[r.category]) // uten drikke
    .filter((r) => !only || only.some((k) => (r.keywords ?? []).includes(k)));
  const visits = await popularity();
  const site = await loadSiteCode();

  const score = (r, month) => {
    const season = SEASON[month].some((k) => (r.keywords ?? []).includes(k)) ? 1e6 : 0;
    return season + (visits.get(r.id.normalize("NFC")) ?? 0) * 100 + Number(r.date.replaceAll("-", "")) / 1e8;
  };

  const rows = [];
  const used = new Set(done);
  const days = args.days ? args.days.split(",").map(Number) : DAYS;
  const end = args.end
    ? new Date(new Date(args.end + "T00:00:00Z").getTime() + 864e5) // til og med
    : new Date(new Date(start + "T00:00:00Z").getTime() + weeks * 7 * 864e5);
  const times = slots(start, end, days, Number(args["per-day"] ?? 1));
  times.forEach((time, i) => {
    const lang = i % 2 === 0 ? "no" : "en";
    // Sesong to uker fram: jul-pins etter ca. 17. desember er for sent
    const month = new Date(time.getTime() + 14 * 864e5).getUTCMonth() + 1;
    const next = recipes
      .filter((r) => !used.has(mediaUrl(lang, r.id)))
      .sort((a, b) => score(b, month) - score(a, month))[0];
    if (!next) return;
    used.add(mediaUrl(lang, next.id));
    const post = site.getRecipeContent(next, lang);
    const body = clip(strip(`${post.description} ${post.longDescription ?? ""}`), 440);
    rows.push([
      clip(strip(post.title), 100),
      mediaUrl(lang, next.id),
      BOARDS[lang][next.category],
      "",
      `${body}\n\n${CTA[lang]}`,
      // UTM-merking: Plausible viser da hvilken pin besøket kom fra
      `${SITE}${lang === "en" ? "/en" : ""}/oppskrift/${encodeURIComponent(next.id)}` +
        `?utm_source=pinterest&utm_medium=pin&utm_campaign=${start}&utm_content=${lang}-${encodeURIComponent(next.id)}`,
      time.toISOString().slice(0, 19),
      (post.keywords ?? next.keywords ?? []).join(", "),
    ]);
  });

  if (!rows.length) return console.log("Alle pins er allerede planlagt 🎉");
  const header = ["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"];
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
  await fs.mkdir(OUT, { recursive: true });
  const file = path.join(OUT, `pinterest-${start}${args.name ? `-${args.name}` : ""}.csv`);
  await fs.writeFile(file, csv);
  console.log(`✓ ${rows.length} pins fra ${start} → ${path.relative(ROOT, file)}`);
  for (const r of rows) console.log(`  ${r[6].slice(0, 10)}  ${r[1].includes("/en/") ? "EN" : "NO"}  ${r[0]}  (${r[2]})`);
}

main();
