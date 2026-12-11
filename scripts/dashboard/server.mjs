// Lokalt dashboard for foodstalker.no: Plausible-tall koblet med oppskriftsdataene
// (kategori, publiseringsdato, språk), Pinterest og kaffeknappen.
//
//   npm run dashboard        → http://localhost:4322
//
// Plausible-nøkkelen leses fra .env (VITE_PLAUSIBLE_API_KEY) og brukes bare her
// på serveren – den sendes aldri til nettleseren.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { CITY_COORDS } from "./byer.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const PORT = Number(process.env.PORT ?? 4322);
const SITE_ID = "foodstalker.no";

try {
  process.loadEnvFile(path.join(ROOT, ".env"));
} catch {}
const KEY = process.env.VITE_PLAUSIBLE_API_KEY;
if (!KEY) {
  console.error("Mangler VITE_PLAUSIBLE_API_KEY i .env");
  process.exit(1);
}

// ---------- Plausible ----------

async function query(body) {
  const res = await fetch("https://plausible.io/api/v2/query", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ site_id: SITE_ID, ...body }),
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error ?? `Plausible svarte ${res.status}`);
  return json.results;
}

// Som query, men et mål (goal) som ikke er satt opp i Plausible gir tom liste
// i stedet for feil – dashboardet viser da hvordan man setter det opp.
async function goalQuery(body) {
  try {
    return { results: await query(body), configured: true };
  } catch (e) {
    if (/not configured/i.test(e.message)) return { results: [], configured: false };
    throw e;
  }
}

const day = (d) => d.toISOString().slice(0, 10);
const regionNames = new Intl.DisplayNames(["nb"], { type: "region" });
const countryName = (code) => {
  try {
    return code ? regionNames.of(code) : "Ukjent";
  } catch {
    return code;
  }
};
function ranges(days) {
  const end = new Date();
  const start = new Date(end.getTime() - (days - 1) * 864e5);
  const prevEnd = new Date(start.getTime() - 864e5);
  const prevStart = new Date(prevEnd.getTime() - (days - 1) * 864e5);
  return { cur: [day(start), day(end)], prev: [day(prevStart), day(prevEnd)] };
}

const PINTEREST = [["is", "visit:source", ["Pinterest"]]];
const EN = [["contains", "event:page", ["/en/"]]];
const NO = [["contains_not", "event:page", ["/en/"]]];

// ---------- Oppskrifter ----------

async function loadRecipes() {
  const no = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/recipes.json"), "utf8"));
  const en = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/recipes.en.json"), "utf8"));
  return new Map(
    no.map((r) => [r.id.normalize("NFC"), { id: r.id, title: r.title, titleEn: en[r.id]?.title, category: r.category, date: r.date }])
  );
}

// «/en/oppskrift/julehavregr%C3%B8t/» → { id, lang }
function parsePage(page) {
  let p = page;
  try {
    p = decodeURI(page);
  } catch {}
  const m = p.normalize("NFC").match(/^(\/en)?\/oppskrift\/([^/?#]+)\/?$/);
  return m ? { id: m[2], lang: m[1] ? "en" : "no" } : null;
}

// ---------- Planlagte pins (pins/pinterest-*.csv) ----------

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push(cell), (cell = "");
    else if (c === "\n") row.push(cell), rows.push(row), (row = []), (cell = "");
    else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows;
}

async function scheduledPins() {
  const dir = path.join(ROOT, "pins");
  const files = (await fs.readdir(dir).catch(() => [])).filter((f) => /^pinterest-.*\.csv$/.test(f));
  const pins = [];
  for (const f of files) {
    const [header, ...rows] = parseCsv(await fs.readFile(path.join(dir, f), "utf8"));
    const col = (name) => header.indexOf(name);
    for (const r of rows) {
      if (!r[col("Title")]) continue;
      const media = r[col("Media URL")];
      pins.push({
        title: r[col("Title")],
        board: r[col("Pinterest board")],
        date: r[col("Publish date")],
        lang: media.includes("/pinterest/en/") ? "en" : "no",
        id: decodeURIComponent(media.split("/").pop().replace(/\.jpg$/, "")).normalize("NFC"),
        file: f,
      });
    }
  }
  return pins.sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Samlet datasett ----------

async function buildData(days) {
  const { cur, prev } = ranges(days);
  const interval = days > 120 ? "time:week" : "time:day";
  const M = ["visitors", "pageviews", "visit_duration", "bounce_rate"];

  const [
    totals, totalsPrev, series, seriesEn, seriesNo, sources, sourcesPrev, pages, pagesPrev,
    pinTotals, pinTotalsPrev, pinSeries, pinPages, countries, cities, countriesPrev, devices, goals, coffeePlace, coffePages, outbound,
    recipes, pins,
  ] = await Promise.all([
    query({ metrics: M, date_range: cur }),
    query({ metrics: M, date_range: prev }),
    query({ metrics: ["visitors", "pageviews"], date_range: cur, dimensions: [interval] }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: [interval], filters: EN }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: [interval], filters: NO }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: ["visit:source"], pagination: { limit: 12 } }),
    query({ metrics: ["visitors"], date_range: prev, dimensions: ["visit:source"], pagination: { limit: 50 } }),
    query({ metrics: ["visitors", "pageviews"], date_range: cur, dimensions: ["event:page"], pagination: { limit: 2000 } }),
    query({ metrics: ["visitors"], date_range: prev, dimensions: ["event:page"], pagination: { limit: 2000 } }),
    query({ metrics: ["visitors"], date_range: cur, filters: PINTEREST }),
    query({ metrics: ["visitors"], date_range: prev, filters: PINTEREST }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: [interval], filters: PINTEREST }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: ["event:page"], filters: PINTEREST, pagination: { limit: 50 } }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: ["visit:country"], pagination: { limit: 15 } }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: ["visit:city_name", "visit:country"], pagination: { limit: 80 } }),
    query({ metrics: ["visitors"], date_range: prev, dimensions: ["visit:country"], pagination: { limit: 50 } }),
    query({ metrics: ["visitors"], date_range: cur, dimensions: ["visit:device"] }),
    query({ metrics: ["visitors", "events"], date_range: cur, dimensions: ["event:goal"] }),
    goalQuery({ metrics: ["visitors", "events"], date_range: cur, dimensions: ["event:props:plassering"], filters: [["is", "event:goal", ["Kaffe"]]] }),
    goalQuery({ metrics: ["events"], date_range: cur, dimensions: ["event:page"], filters: [["is", "event:goal", ["Kaffe"]]], pagination: { limit: 20 } }),
    goalQuery({ metrics: ["events"], date_range: cur, dimensions: ["event:props:url"], filters: [["is", "event:goal", ["Outbound Link: Click"]]], pagination: { limit: 15 } }),
    loadRecipes(),
    scheduledPins(),
  ]);

  const metric = (rows, i = 0) => rows[0]?.metrics[i] ?? 0;
  const prevBy = (rows) => new Map(rows.map((r) => [r.dimensions[0], r.metrics[0]]));

  // Besøk per oppskrift (norsk + engelsk side lagt sammen, og hver for seg)
  const perRecipe = new Map();
  const addPage = (rows, field) => {
    for (const r of rows) {
      const p = parsePage(r.dimensions[0]);
      if (!p || !recipes.has(p.id)) continue;
      const e = perRecipe.get(p.id) ?? { no: 0, en: 0, prev: 0, pinterest: 0 };
      if (field === "cur") e[p.lang] += r.metrics[0];
      else e[field] += r.metrics[0];
      perRecipe.set(p.id, e);
    }
  };
  addPage(pages, "cur");
  addPage(pagesPrev, "prev");
  addPage(pinPages, "pinterest");

  const recipeRows = [...recipes.values()].map((r) => {
    const v = perRecipe.get(r.id.normalize("NFC")) ?? { no: 0, en: 0, prev: 0, pinterest: 0 };
    return { ...r, visitors: v.no + v.en, no: v.no, en: v.en, prev: v.prev, pinterest: v.pinterest };
  });

  const categories = {};
  for (const r of recipeRows) {
    const c = (categories[r.category] ??= { category: r.category, visitors: 0, prev: 0, recipes: 0 });
    c.visitors += r.visitors;
    c.prev += r.prev;
    c.recipes += 1;
  }

  // Ikke-oppskriftssider (forsiden, kart, kategorier …)
  const otherPages = pages
    .filter((r) => !parsePage(r.dimensions[0]))
    .slice(0, 12)
    .map((r) => ({ page: decodeURIComponent(r.dimensions[0]), visitors: r.metrics[0] }));

  const sp = prevBy(sourcesPrev);
  const goalRows = goals.map((g) => ({ goal: g.dimensions[0], visitors: g.metrics[0], events: g.metrics[1] }));
  const today = new Date().toISOString().slice(0, 19);

  return {
    range: { days, cur, prev, interval: interval === "time:week" ? "week" : "day" },
    totals: {
      visitors: [metric(totals, 0), metric(totalsPrev, 0)],
      pageviews: [metric(totals, 1), metric(totalsPrev, 1)],
      duration: [metric(totals, 2), metric(totalsPrev, 2)],
      bounce: [metric(totals, 3), metric(totalsPrev, 3)],
      pinterest: [metric(pinTotals), metric(pinTotalsPrev)],
      coffee: coffeePlace.configured ? coffeePlace.results.reduce((s, r) => s + r.metrics[1], 0) : null,
    },
    series: series.map((r) => ({ date: r.dimensions[0], visitors: r.metrics[0], pageviews: r.metrics[1] })),
    seriesLang: {
      no: seriesNo.map((r) => ({ date: r.dimensions[0], visitors: r.metrics[0] })),
      en: seriesEn.map((r) => ({ date: r.dimensions[0], visitors: r.metrics[0] })),
    },
    sources: sources.map((r) => ({ source: r.dimensions[0], visitors: r.metrics[0], prev: sp.get(r.dimensions[0]) ?? 0 })),
    // Landkode (NO) → norsk navn (Norge)
    countries: countries.map((r) => ({
      code: r.dimensions[0], country: countryName(r.dimensions[0]), visitors: r.metrics[0],
      prev: prevBy(countriesPrev).get(r.dimensions[0]) ?? 0,
    })),
    // Byer, med koordinater for norske byer vi kjenner (byer.mjs) til kartet
    cities: cities.map((r) => {
      const [lat, lon] = (r.dimensions[1] === "NO" && CITY_COORDS[r.dimensions[0]]) || [null, null];
      return { city: r.dimensions[0] || "Ukjent by", country: countryName(r.dimensions[1]), code: r.dimensions[1], visitors: r.metrics[0], lat, lon };
    }),
    devices: devices.map((r) => ({ device: r.dimensions[0], visitors: r.metrics[0] })),
    recipes: recipeRows.sort((a, b) => b.visitors - a.visitors),
    categories: Object.values(categories).sort((a, b) => b.visitors - a.visitors),
    otherPages,
    pinterest: {
      series: pinSeries.map((r) => ({ date: r.dimensions[0], visitors: r.metrics[0] })),
      published: pins.filter((p) => p.date <= today),
      upcoming: pins.filter((p) => p.date > today),
      total: pins.length,
    },
    coffee: {
      configured: coffeePlace.configured,
      byPlace: coffeePlace.results.map((r) => ({ place: r.dimensions[0], visitors: r.metrics[0], clicks: r.metrics[1] })),
      byPage: coffePages.results.map((r) => ({ page: decodeURIComponent(r.dimensions[0]), clicks: r.metrics[0] })),
    },
    outbound: {
      configured: outbound.configured,
      links: outbound.results.map((r) => ({ url: r.dimensions[0], clicks: r.metrics[0] })),
    },
    goals: goalRows,
  };
}

// 5 minutters hurtigbuffer per periode, så Plausible ikke får for mange kall
const cache = new Map();
async function getData(days) {
  const hit = cache.get(days);
  if (hit && Date.now() - hit.at < 5 * 60e3) return hit.data;
  const data = await buildData(days);
  cache.set(days, { at: Date.now(), data });
  return data;
}

// ---------- HTTP ----------

const html = path.join(path.dirname(new URL(import.meta.url).pathname), "index.html");

// Kjøres direkte (npm run dashboard) → start serveren. Importert (export.mjs) → bare data.
export { buildData };
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    try {
      if (url.pathname === "/api/data") {
        const days = [7, 30, 90, 365].includes(Number(url.searchParams.get("days")))
          ? Number(url.searchParams.get("days"))
          : 30;
        if (url.searchParams.has("fresh")) cache.delete(days);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(await getData(days)));
      } else if (url.pathname === "/norge.geo.json") {
        res.writeHead(200, { "Content-Type": "application/geo+json" });
        res.end(await fs.readFile(path.join(path.dirname(new URL(import.meta.url).pathname), "norge.geo.json")));
      } else if (url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(await fs.readFile(html));
      } else {
        res.writeHead(404).end();
      }
    } catch (e) {
      console.error(e);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: e.message }));
    }
  })
  .listen(PORT, "127.0.0.1", () => console.log(`📊 Foodstalker-dashboard: http://localhost:${PORT}`));
