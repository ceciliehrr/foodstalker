// Regner om mellom gram og desiliter for vanlige varer, til bryteren
// «Oppskrift / Gram / Desiliter» over ingredienslisten.
//
// Tallene er gram per desiliter (løst fylt mål) og er omtrentlige – en dl mel
// kan veie 55–65 g. Derfor vises omregnede mengder alltid med «ca.».
// Ss og ts regnes ikke om; det er det folk måler små mengder med.
// Nye varer: legg til navnet slik det står i recipes.json (små bokstaver).

const GRAMS_PER_DL: Record<string, number> = {
  // mel og stivelse
  hvetemel: 60,
  mel: 60,
  "tipo 00 mel": 60,
  pizzamel: 60,
  fullkornshvetemel: 55,
  "finmalt rugmel": 50,
  mandelmel: 40,
  "sammalt hvete": 55,
  "sammalt hvete, grov": 55,
  "sammalt hvete, fin": 55,
  rugmel: 50,
  "sammalt rug": 55,
  speltmel: 55,
  "maseca mel": 50,
  potetmel: 80,
  maisenna: 55,
  // sukker og søtt
  sukker: 85,
  "brunt sukker": 80,
  melis: 55,
  kakao: 40,
  honning: 140,
  sirup: 140,
  "mørk sirup": 140,
  "lys sirup": 140,
  // gryn, ris, tørrvarer
  havregryn: 35,
  "lettkokte havregryn": 35,
  ris: 85,
  basmatiris: 85,
  risottoris: 90,
  kokosmasse: 35,
  mandler: 65,
  rosiner: 65,
  solsikkekjerner: 60,
  sesamfrø: 60,
  linfrø: 65,
  // fett
  smør: 95,
  meierismør: 95,
  margarin: 95,
  olje: 90,
  olivenolje: 90,
  solsikkeolje: 90,
  "nøytral olje": 90,
  // meieri og væske
  melk: 100,
  lettmelk: 100,
  helmelk: 100,
  kremfløte: 100,
  fløte: 100,
  matfløte: 100,
  rømme: 100,
  lettrømme: 100,
  "crème fraîche": 100,
  "creme fraiche": 100,
  yoghurt: 100,
  "yoghurt naturell": 100,
  "naturell yoghurt": 100,
  "gresk yoghurt": 110,
  "h-melk": 100,
  vann: 100,
  "lunket vann": 100,
  eggehvite: 100,
  sitronsaft: 100,
  "ferskpresset sitronsaft": 100,
  // kraft, vin og eddik (væske ≈ vann)
  kyllingkraft: 100,
  oksekraft: 100,
  grønnsakskraft: 100,
  fiskekraft: 100,
  rødvin: 100,
  hvitvin: 100,
  "tørr hvitvin": 100,
  hvitvinseddik: 100,
  eplecidereddik: 100,
};

export type UnitMode = "original" | "gram" | "dl";

const ALWAYS_GRAMS = new Set(["smør", "meierismør", "margarin"]);

const stripHtml = (s = "") => s.replace(/<[^>]*>/g, "").trim().toLowerCase();

export function gramsPerDl(name: string): number | undefined {
  return GRAMS_PER_DL[stripHtml(name)];
}

const QTY = /^(ca\. )?(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))? (g|kg|dl|l)$/;

/** Kan denne mengden av denne varen vises i både gram og desiliter? */
export function isConvertible(quantity: string, name: string): boolean {
  return gramsPerDl(name) !== undefined && QTY.test((quantity ?? "").trim());
}

function roundGrams(g: number): string {
  if (g >= 50) return String(Math.round(g / 5) * 5);
  return String(Math.max(1, Math.round(g)));
}

function roundDl(dl: number): string {
  // Små mengder i kvarte dl, mellomstore i halve, store i hele (12 dl sukker,
  // ikke 1.2 l) – aldri 0
  const step = dl < 2 ? 0.25 : dl < 10 ? 0.5 : 1;
  const r = Math.max(0.25, Math.round(dl / step) * step);
  return String(Number(r.toFixed(2)));
}

/**
 * Tar en (allerede skalert) mengde, f.eks. "300 g", og viser den i valgt enhet.
 * Returnerer mengden uendret når den ikke kan eller skal regnes om.
 */
export function convertQuantity(
  quantity: string,
  name: string,
  mode: UnitMode
): string {
  if (mode === "original") return quantity;
  const density = gramsPerDl(name);
  const m = (quantity ?? "").trim().match(QTY);
  if (!density || !m) return quantity;

  const [, , a, b, unit] = m;
  const isWeight = unit === "g" || unit === "kg";
  // Fast fett måles ikke i dl – står i gram også i desiliter-visningen
  if (mode === "dl" && isWeight && ALWAYS_GRAMS.has(stripHtml(name))) {
    return quantity;
  }
  if ((mode === "gram" && isWeight) || (mode === "dl" && !isWeight)) {
    return quantity; // står allerede i ønsket enhet
  }

  const toGrams = (v: number) => (unit === "l" ? v * 10 : v) * density;
  const toDl = (v: number) => (unit === "kg" ? v * 1000 : v) / density;
  const conv = (v: string) =>
    mode === "gram" ? roundGrams(toGrams(Number(v))) : roundDl(toDl(Number(v)));

  // Store vekter vises i kg (1500 g → 1.5 kg). Desiliter beholdes som dl,
  // slik man skriver i norske oppskrifter («12 dl sukker»).
  if (mode === "gram" && Number(conv(a)) >= 1000) {
    const kg = (v: string) => String(Number((Number(conv(v)) / 1000).toFixed(1)));
    const amount = b ? `${kg(a)}-${kg(b)}` : kg(a);
    return `ca. ${amount} kg`;
  }
  const amount = b ? `${conv(a)}-${conv(b)}` : conv(a);
  return `ca. ${amount} ${mode === "gram" ? "g" : "dl"}`;
}
