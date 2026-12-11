// Eksporterer dashboard-tallene som CSV-filer, til artifacten «Foodstalker-tall»
// på claude.ai (mobil). Plausible er ikke koblet til Claude, så artifacten viser
// et øyeblikksbilde – kjør denne og be Claude laste opp filene på nytt.
//
//   npm run dashboard:export        → dashboard-export/*.csv (gitignorert)
import fs from "node:fs/promises";
import path from "node:path";
import { buildData } from "./server.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.join(ROOT, "dashboard-export");

const cell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (cols, rows) => [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n") + "\n";
const pct = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 1000) / 10 : "");

const d30 = await buildData(30);
const d90 = await buildData(90);
const t = d30.totals;
await fs.mkdir(OUT, { recursive: true });

const files = {
  "oversikt.csv": csv(["metric", "label", "value", "prev", "change_pct"], [
    { metric: "visitors", label: "Besøkende", value: t.visitors[0], prev: t.visitors[1], change_pct: pct(...t.visitors) },
    { metric: "pageviews", label: "Sidevisninger", value: t.pageviews[0], prev: t.pageviews[1], change_pct: pct(...t.pageviews) },
    { metric: "duration_s", label: "Snitt besøkstid (sek)", value: t.duration[0], prev: t.duration[1], change_pct: pct(...t.duration) },
    { metric: "bounce_pct", label: "Fluktfrekvens (%)", value: t.bounce[0], prev: t.bounce[1], change_pct: pct(...t.bounce) },
    { metric: "pinterest", label: "Fra Pinterest", value: t.pinterest[0], prev: t.pinterest[1], change_pct: pct(...t.pinterest) },
    { metric: "coffee", label: "Kaffeklikk", value: t.coffee ?? 0, prev: "", change_pct: "" },
  ]),
  "daglig.csv": (() => {
    const no = new Map(d90.seriesLang.no.map((r) => [r.date, r.visitors]));
    const en = new Map(d90.seriesLang.en.map((r) => [r.date, r.visitors]));
    const pin = new Map(d90.pinterest.series.map((r) => [r.date, r.visitors]));
    return csv(["date", "norsk", "engelsk", "pinterest"], d90.series.map((r) => ({
      date: r.date, norsk: no.get(r.date) ?? 0, engelsk: en.get(r.date) ?? 0, pinterest: pin.get(r.date) ?? 0,
    })));
  })(),
  "kilder.csv": csv(["source", "visitors", "prev", "change_pct"], d30.sources.map((r) => ({ ...r, change_pct: pct(r.visitors, r.prev) }))),
  "kategorier.csv": csv(["category", "visitors", "prev", "recipes", "per_recipe"], d30.categories.map((c) => ({ ...c, per_recipe: Math.round((c.visitors / c.recipes) * 10) / 10 }))),
  "oppskrifter.csv": csv(["id", "title", "category", "published", "visitors", "prev", "change_pct", "norsk", "engelsk", "pinterest"],
    d30.recipes.map((r) => ({ ...r, published: r.date, norsk: r.no, engelsk: r.en, change_pct: pct(r.visitors, r.prev) }))),
  "pins.csv": csv(["date", "lang", "title", "board"], d30.pinterest.upcoming.map((p) => ({ ...p, date: p.date.slice(0, 16) }))),
  "land.csv": csv(["code", "country", "visitors", "prev", "change_pct"], d30.countries.map((r) => ({ ...r, change_pct: pct(r.visitors, r.prev) }))),
  "byer.csv": csv(["city", "country", "visitors", "lat", "lon"], d30.cities),
  "kaffe.csv": csv(["place", "clicks"], d30.coffee.byPlace.map((r) => ({ place: r.place, clicks: r.clicks }))),
};
for (const [name, text] of Object.entries(files)) await fs.writeFile(path.join(OUT, name), text);
// Omrisset av Norge til kartet (endres ikke – lastes bare opp én gang)
await fs.copyFile(path.join(ROOT, "scripts/dashboard/norge.geo.json"), path.join(OUT, "norge.json"));
console.log(`✓ ${Object.keys(files).length} filer i dashboard-export/ (${d30.range.cur.join(" – ")})`);
