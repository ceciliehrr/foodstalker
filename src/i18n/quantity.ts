// Mengder på engelsk: dl/cl blir ml, norske enheter får engelske navn
// (ss → tbsp, fedd → cloves …), «ca.» → «approx.», «smak til» → «to taste».
// Brukes etter skalering og gram/volum-omregning, så tallene er riktige.
import type { Lang } from "./index";

// [entall, flertall]
const UNITS_EN: Record<string, [string, string]> = {
  g: ["g", "g"],
  kg: ["kg", "kg"],
  ml: ["ml", "ml"],
  l: ["l", "l"],
  ss: ["tbsp", "tbsp"],
  ts: ["tsp", "tsp"],
  krm: ["pinch", "pinches"],
  stk: ["", ""],
  fedd: ["clove", "cloves"],
  m: ["m", "m"],
  pakke: ["pack", "packs"],
  pakker: ["pack", "packs"],
  pose: ["bag", "bags"],
  poser: ["bag", "bags"],
  boks: ["can", "cans"],
  bokser: ["can", "cans"],
  beger: ["tub", "tubs"],
  glass: ["jar", "jars"],
  flaske: ["bottle", "bottles"],
  flasker: ["bottle", "bottles"],
  oppskrift: ["batch", "batches"],
  neve: ["handful", "handfuls"],
  never: ["handful", "handfuls"],
  håndfull: ["handful", "handfuls"],
  håndfuller: ["handful", "handfuls"],
  klype: ["pinch", "pinches"],
  klyper: ["pinch", "pinches"],
  dryss: ["sprinkle", "sprinkles"],
  skvis: ["squeeze", "squeezes"],
  klunk: ["glug", "glugs"],
  klunker: ["glug", "glugs"],
  kvast: ["sprig", "sprigs"],
  kvaster: ["sprig", "sprigs"],
  bunt: ["bunch", "bunches"],
  bunter: ["bunch", "bunches"],
  skive: ["slice", "slices"],
  skiver: ["slice", "slices"],
  kurv: ["punnet", "punnets"],
  kurver: ["punnet", "punnets"],
  blad: ["leaf", "leaves"],
  blader: ["leaf", "leaves"],
  stilk: ["stalk", "stalks"],
  stilker: ["stalk", "stalks"],
  remse: ["strip", "strips"],
  remser: ["strip", "strips"],
  plate: ["sheet", "sheets"],
  plater: ["sheet", "sheets"],
  dråpe: ["drop", "drops"],
  dråper: ["drop", "drops"],
  tommel: ["thumb-sized piece", "thumb-sized pieces"],
};

const fmt = (n: number) => String(Number(n.toFixed(2)));

const QTY = /^(ca\. )?(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))? (\S+)$/;

export function localizeQuantity(quantity: string, lang: Lang): string {
  if (lang === "no" || !quantity) return quantity;
  const q = quantity.trim();
  if (q === "smak til") return "to taste";

  const m = q.match(QTY);
  if (!m) return q;
  let [, approx, a, b, unit] = m;
  let from = Number(a);
  let to = b ? Number(b) : undefined;

  // dl og cl → ml
  const factor = unit === "dl" ? 100 : unit === "cl" ? 10 : 0;
  if (factor) {
    from *= factor;
    if (to !== undefined) to *= factor;
    unit = "ml";
  }

  const names = UNITS_EN[unit];
  const amount = to !== undefined ? `${fmt(from)}-${fmt(to)}` : fmt(from);
  const plural = to !== undefined || from > 1;
  const unitEn = names ? names[plural ? 1 : 0] : unit;
  const prefix = approx ? "approx. " : "";
  return unitEn ? `${prefix}${amount} ${unitEn}` : `${prefix}${amount}`;
}
