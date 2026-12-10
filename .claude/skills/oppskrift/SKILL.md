---
name: oppskrift
description: Legg til eller oppdater en oppskrift i src/data/recipes.json — riktig skjema, fast bilde-rekkefølge (orientation) og Foodstalker-sjargongen. Bruk når brukeren ber om å legge til en ny oppskrift, redigere en eksisterende, eller rette bilderekkefølge/orientation i recipes.json.
---

# Oppskrift i recipes.json

`src/data/recipes.json` er kilden til sannhet for alle oppskrifter (se CLAUDE.md). Filen er stor
(500+ KB) — bruk `Read` med `offset`/`limit`, eller `grep -n '"id": "..."'` for å finne riktig sted,
ikke les hele filen på én gang.

## Skjema per oppskrift

```json
{
  "id": "kebab-slug",
  "imageurl": "https://foodstalker.b-cdn.net/ÅR/slug/hovedbilde.jpg",
  "alt": "kort beskrivelse av hovedbildet",
  "title": "Tittel med stor forbokstav",
  "date": "YYYY-MM-DD",
  "category": "hverdag | helg | søtt | turmat | drikke | tilbehør",
  "bakst": true,  // valgfritt: kaker, brød, paier, deig – gir gram/desiliter-bryter
  "description": "Én kort setning, samme tone som Tips-teksten.",
  "longDescription": "2-4 setninger, gjerne en liten historie om hvor oppskriften kommer fra.",
  "time": 30,
  "portions": 4,
  "tips": "Praktiske tips i løpende tekst.",
  "chef": "Navn (eller flere navn) — vises under 'Hvem har vi stalket?' med lenke fra tipsurl.",
  "tipsurl": "https://... (tom streng hvis ingen kilde å lenke til)",
  "ingredients": [
    { "title": "Valgfri gruppetittel, f.eks. 'Paideig'", "ingredients": [
      { "quantity": "300 g", "name": "mel", "details": "" }
    ]}
  ],
  "steps": [
    { "title": "Valgfri overskrift på steget", "description": "Imperativ, andre person: 'Kutt løken...'" }
  ],
  "equipment": [ { "name": "pastamaskin", "details": "" } ],  // valgfritt: utstyr, ikke ingrediens
  "images": [ /* se eget avsnitt under */ ],
  "keywords": ["3-6", "søkeord", "på", "norsk"]
}
```

Ny oppskrift legges til **sist** i arrayet — index.astro sorterer selv på `date` ved rendering,
rekkefølgen i filen spiller ingen rolle.

## Ingrediensregler (avtalt med brukeren des. 2026)

Ingrediensdataene brukes til **porsjonsskalering** (må bli riktig) og senere en **handleliste**
(da må samme vare hete det samme). Google/strukturerte data er ikke viktig.

**`quantity` – bare tre varianter:**
1. Tall + enhet: `"200 g"`, `"1.5 dl"`, `"2-3 ss"` (punktum som desimaltegn).
2. `"ca."` + tall + enhet: `"ca. 600 g"` – skaleres, beholder «ca.».
3. `"smak til"` – bare for det man faktisk smaker til med: salt, pepper, syre, sukker/honning,
   sennep o.l. i en saus. **Ikke** for stekefett, urter, pynt eller tilbehør – der brukes et
   kjøkkenmål (`1-2 ss` olje til steking, `1 neve` koriander, `1 håndfull` isbiter) og resten
   av forklaringen i `details`.

Tom `quantity` er ikke lov. Annen tekst («Husk:», «hakket», «bland inn», «nok») hører ikke hjemme
i `quantity`.

**Enheter – fast liste, kjøkkenmål er lov, med riktig entall/flertall:** g, kg, dl, l, cl, ss, ts,
krm, stk, fedd, pakke, pose/poser, boks/bokser, og kjøkkenmål som neve/never, klype/klyper, dryss,
skvis, klunk/klunker, kvast, bunt, skive/skiver, håndfull/håndfuller, beger, glass, m (meter), kurv, blad/blader, stilk/stilker,
remse/remser, plate/plater, flaske, dråpe/dråper, tommel, og `oppskrift` (for en hel
grunnoppskrift det lenkes til, f.eks. `1 oppskrift` pasta). Beskrivende ord som «liten»,
«stor», «rause», «godt» er ikke enheter.

**`name` – én vare per linje, samme vare heter det samme:**
- Del opp «salt og pepper» → `salt` og `pepper`, begge `"smak til"`.
- Valgfrie alternativer: første vare i `name`, resten i `details` (`smør` / `eller olje`).
- Gul løk, rødløk, sjalottløk og hvitløk er egne varer. «løk» uten spesifikasjon = `gul løk`
  (sjekk konteksten først).
- Ord om **hva man kjøper** står i navnet: fersk, hel, malt, røkt, grov, tørr, flytende
  (`fersk ingefær`, `hel pepper`). **Disse må aldri fjernes** – et skript i 2025 strippet dem og
  ødela oppskrifter (fersk gjær ble «gjær»).
- Ord om **hva man gjør hjemme** står i `details`: hakket, finhakket, kuttet, revet, kald,
  romtemperert (`persille` / `hakket`).

**Endringer som kan påvirke smak eller forståelse** (nye/gjettede mengder, endret navn,
flytting ut av ingredienslisten) skal alltid listes eksplisitt for brukeren.

**Opprydding i eksisterende data:** aldri masseendring rett på `master`. Egen branch, små bolker
per regel med lesbar før→etter-liste som brukeren ser gjennom, og et sjekkskript som bekrefter at
ingen ord forsvinner (bare flyttes). Validering ved bygg starter som advarsel, blir streng når
alt er ryddet.

**`bakst`:** Bryteren vises bare på oppskrifter med `"bakst": true`. Ved ny oppskrift: **foreslå**
om den er bakst (kaker, brød, paier, deig) **og spør brukeren** – sett det aldri selv.
Smør (smør/meierismør/margarin) står alltid i gram, også i desiliter-visningen.

**Gram/desiliter-bryteren** (`src/utils/unitConversion.ts`) regner om g/kg ↔ dl/l for varer som
står i `GRAMS_PER_DL`. Bruker en ny oppskrift en vanlig vare i g/dl som mangler der (f.eks. en ny
meltype), legg den til med gram per dl. Ss/ts regnes aldri om.

**Validering:** `npm run validate` (kjører også automatisk i `prebuild`) sjekker reglene over i
`scripts/validate-ingredients.js`. Kjør den etter at du har lagt inn eller endret en oppskrift,
og rett advarslene før du sier at du er ferdig. Nye enheter legges til i `UNITS` der og i
enhetslista over.

## Bilder: fast orientation-mønster (viktig!)

`ImageGallery.vue` bruker CSS multi-column masonry. **Nesten alle** oppskrifter (108 av 110, sjekket
juli 2026) bruker akkurat dette mønsteret for `orientation`-feltet i `images`-arrayet, i denne
rekkefølgen:

```
landscape, portrait, portrait, landscape, landscape, portrait
```

Dette er en **fast visuell mal**, ikke en kronologisk gjenfortelling av stegene — bildene trenger
ikke følge oppskriftens rekkefølge. Når du legger til eller retter bilder:

1. Behold alltid mønsteret over (3 landscape + 3 portrait, i akkurat den rekkefølgen).
2. Innenfor hver orientering (de 3 landscape-slottene, de 3 portrait-slottene) kan du gjerne
   sortere kronologisk etter stegene — det er finpuss, ikke hovedregelen.
3. Ikke "korriger" bilderekkefølgen ut fra alt-tekst alene og tro at avvik fra kronologi er en feil
   — sjekk `orientation`-mønsteret først. Et bilde med "ferdig ..." i alt-teksten midt i arrayet er
   normalt, ikke en bug.
4. To oppskrifter (`sitronkake`, `brune-pinner`) brukte historisk et alternativt mønster
   (`landscape, portrait, landscape, portrait, landscape, portrait`) — de er nå standardisert til
   samme mønster som resten. Ikke gjeninnfør avvik med mindre brukeren ber om det eksplisitt.

Mangler ekte bilder ennå (bildene kommer i etterkant)? Bruk en tydelig placeholder-URL som ikke
finnes på CDN (f.eks. `https://foodstalker.b-cdn.net/ÅR/slug/PLACEHOLDER.jpg`), sett `alt` til noe
som "PLACEHOLDER - bytt ut når bilde er lastet opp", og si tydelig fra til brukeren at
`npm run build` vil feile for akkurat den siden til bildet er erstattet (Astro sitt `<Image>`
prøver å hente/optimalisere eksterne bilder ved bygg). `npm run dev` går fint helt til man besøker
akkurat den siden. Legg gjerne inn 6 tomme `images`-slots (riktig orientation-mønster, tom
`url`/`alt`) som brukeren selv fyller inn etter fotografering.

## Bildebehandling (brukerens arbeidsflyt)

Brukeren redigerer bildene selv i **Lightroom Classic** før de lastes opp:

1. **Auto** (autofiks) i Basic-panelet.
2. Preset **Food → FD01**.
3. **Ingen beskjæring.** Nettsiden beskjærer selv med `object-fit: cover` der det trengs, og
   Astro konverterer til WebP og riktig størrelse ved bygg. Ikke foreslå beskjæring, Photoshop
   eller egen WebP-konvertering.
4. Eksporterer to versjoner av hvert bilde: én **stor** (arkiv) og én som er **maks 300 KB**
   (JPEG, sRGB, «Limit File Size To: 300 K»). **Det er de små som lastes opp til Bunny** og
   brukes på nettsiden. Tidligere oppskrifter ligger på ca. 300–360 KB per bilde.
   **Image Sizing må være på** (Resize to Fit → Long Edge ca. 1600 px): uten det eksporteres
   full 6000 px, og Lightroom klarer ikke å nå 300 KB — filene blir 1–2 MB likevel. Nettsiden
   viser bildene på maks 800 px bredde, så 1600 px holder også for retina.

5. Web-eksporten har **egen eksport-preset og egen mappe** (aldri samme mappe som de store), med
   **Existing Files: Overwrite WITHOUT WARNING** — da beholder en re-eksport samme filnavn.
   Brukeren purger Bunny-cachen selv etter re-opplasting.

Sjekk filstørrelsene når du lister en Bunny-mappe: ligger bildene på 1–2 MB / 6000 px, mangler
Image Sizing i eksporten (skjedde med `julehavregrøt` des. 2026) — si fra til brukeren. Filnavn
med `-2`/`-3` er Lightroom sin navnekollisjon i eksportmappen, ikke en egen versjon.

Når du hjelper med bilder: gjenta denne flyten (f.eks. ved spørsmål om eksport eller Lightroom),
og husk at det trengs 3 liggende + 3 stående bilder (se orientation-mønsteret over).

## Regler avtalt med brukeren (des. 2026)

- **Navn:** Bunny-mappen heter `ÅR/<id>`, nøyaktig lik oppskriftens `id` — æøå beholdes. Skriv
  æøå rått i URL-ene i `recipes.json` (ikke `%C3%B8`), URL-encode kun i curl-kall. Eldre
  oppskrifter har ofte annet mappenavn enn id og blandet encoding — ikke rett dem.
- **Bildevalg:** Brukeren sikter på å laste opp nøyaktig 3 liggende + 3 stående. Er det flere
  eller færre: lag et forslag og **spør brukeren** før det skrives inn.
- **For få bilder av én orientering:** gjenbruk et bilde av samme orientering to ganger (ikke
  placeholder). Nevn det i forslaget du viser brukeren.
- **Hovedbilde (`imageurl`):** spør alltid brukeren — aldri velg selv.

## Hente bilder fra Bunny CDN

Brukeren laster ofte opp bilder til Bunny Storage før oppskriften skal skrives.

1. **Liste filer i en mappe:** `.env` har `BUNNY_STORAGE_KEY` — en **read-only**-nøkkel til
   storage-sonen `foodstalker` (gitignored, aldri skriv ut verdien). Bruk hovedendepunktet
   `storage.bunnycdn.com` (`se.storage...` gir 401):
   ```bash
   set -a && . ./.env && set +a
   curl -s -H "AccessKey: $BUNNY_STORAGE_KEY" \
     "https://storage.bunnycdn.com/foodstalker/ÅR/mappenavn-url-encodet/"
   ```
   Svaret er JSON med `ObjectName` og `Length` per fil. Nøkkelen kan ikke laste opp eller slette.
2. Mangler nøkkelen: be brukeren lime inn filnavnene fra Bunny-dashbordet (merk alt i mappen og
   kopier). `bunny`-CLI-en er ikke installert i Claude Code-sesjonen.
3. Selve bildefilene er offentlig tilgjengelige på `https://foodstalker.b-cdn.net/ÅR/mappenavn/fil.jpg`
   — ingen autentisering trengs for å laste dem ned med `curl`. Mappenavn med norske tegn (æøå) må
   URL-encodes i curl-kallet (`%C3%B8` for `ø` osv.), men lagres **rått** (ikke encodet) i
   `recipes.json` — se eksisterende konvensjon i filen (mange eldre oppskrifter har æøå rått i URL-en).
4. Last ned bildene til scratchpad-mappa, sjekk orientering med
   `sips -g pixelWidth -g pixelHeight fil.jpg` (landscape når bredde > høyde), og bruk `Read`
   -verktøyet på de lokale filene for å faktisk se motivet — det trengs for å skrive treffende
   alt-tekster og for å plukke riktige 6 bilder (se under).
5. Det er vanlig å ha flere bilder tilgjengelig enn de 6 som trengs til orientation-mønsteret. Foreslå
   de 6 som forteller historien best (ingredienser → prosess → ferdig rett → evt. serveringsforslag)
   i stedet for bare de første 6 alfabetisk/kronologisk — og spør brukeren før du skriver dem inn.
6. Hovedbildet (topplevel `imageurl`) trenger ikke gjentas i `images`-arrayet (71 av 110 sjekket
   oppskrifter gjør ikke det), men gjøres det, ligger det oftest i siste `portrait`-slot — det er et
   vanlig mønster, ikke en fast regel.

## Stemme og sjargong

Oppskriftene er skrevet i en uformell, personlig tone — se f.eks. `gulasjsuppe`, `taco-med-svinenakke`
eller `middelalderpai` for referanse.

- **Steg**: imperativ, andre person ("Kutt løken", "La det putre"). Korte setninger, ingen overflødig
  høflighet.
- **description**: én kort setning, gjerne litt lekent ("Ta hverdagen tilbake med varmende
  gulasjsuppe.").
- **longDescription**: 2-4 setninger, gjerne en liten anekdote — hvem ga oss oppskriften, hvorfor vi
  lager den, en personlig detalj. Ikke bare en nøktern beskrivelse av retten.
- **tips**: praktiske, muntlige tips i løpende tekst — variasjoner, oppbevaring, snarveier. Kan bruke
  `<a href='/oppskrift/...'>`-lenker til andre oppskrifter på siden.
- **chef**: navnet(e) på hvem oppskriften er "stalket" fra, eller hvem i familien/vennekretsen som
  laget/videreutviklet den (f.eks. "Cecilie og Pete", "Ingvild Hasle, videreutviklet av Pete og Cec").
  Kan også være noe kreativt/spøkefullt (f.eks. "middelaldern") hvis brukeren ber om det spesifikt —
  følg instruksen, ikke skjemaets "vanlige" mønster, når brukeren eksplisitt ønsker noe annet.
- Typiske ord/uttrykk i denne sjargongen: "digg", "no godt", "server med", "smak til", "putre",
  "fres". Unngå stiv/formell matbloggtone.

## Sikker redigering ved bulk-endringer

`recipes.json` er formatert med 2-space indent (ikke `ensure_ascii`), og `keywords`-arrayer er
komprimert til én linje når de er ≤80 tegn (Prettier printWidth-oppførsel), ellers flerlinjet. Ved
endringer på tvers av mange oppskrifter (f.eks. bilderekkefølge):

1. Gjør endringen i en Python-kopi av dataene (`json.load` → endre kun det du trenger → `json.dumps(...,
   ensure_ascii=False, indent=2)`).
2. Kjør en regex-pass som komprimerer `"keywords": [...]` tilbake til én linje der det passer (se
   under), ellers blir hele filen "reformatert" og diffen blir ubrukelig stor.
3. Diff mot originalen og sjekk at *kun* de linjene du forventet er endret, før du skriver filen
   tilbake.

```python
pattern = re.compile(r'( *)"keywords": \[\n((?:\s+"(?:[^"\\]|\\.)*",?\n)+)\s+\]')
def compact_keywords(m):
    indent = m.group(1)
    items = re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2))
    joined = ', '.join(f'"{i}"' for i in items)
    single = f'{indent}"keywords": [{joined}]'
    return single if len(single) <= 80 else m.group(0)
out = pattern.sub(compact_keywords, out)
```

Enkeltoppskrift-endringer (én ny oppskrift, én rettelse) er enklere å gjøre direkte med `Edit`-verktøyet.
