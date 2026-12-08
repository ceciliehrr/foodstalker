// Teknikker som går igjen i oppskriftene. Hver teknikk får en egen side under
// /teknikker/<slug>, og stegene i oppskriftene lenker automatisk hit når `match`
// treffer teksten i et steg (se src/utils/recipeLinks.js).
//
// Tanken er å forklare HVORFOR vi gjør det — slik en kokk tenker — ikke bare hvordan.
//
// `alsoRecipes` tar med oppskrifter som ER teknikken uten å nevne ordet i stegene.
//
// `match` kjøres mot steg-teksten (uten HTML, små bokstaver). Bruk `L` for
// "en bokstav" så æøå regnes som del av ordet (JS sin \b gjør ikke det).

const L = "\\p{L}";
const word = (src) => new RegExp(`(?<!${L})(?:${src})(?!${L})`, "iu");

export const techniques = [
  {
    slug: "riste",
    title: "Riste",
    emoji: "🥜",
    short: "Tørr varme vekker smaken i nøtter, frø og krydder.",
    why: [
      "Når du rister nøtter og frø, driver varmen ut fukt og setter i gang Maillard-reaksjonen i overflaten – den samme reaksjonen som gir brødskorpe og stekeskorpe. Det dannes hundrevis av nye smaksstoffer, og nøttene blir sprøere og smaker mer av seg selv.",
      "Hele krydder rister vi fordi de aromatiske oljene sitter innestengt. Varmen løser dem ut, og krydderet går fra flatt til duftende på et minutt. Derfor rister vi før vi knuser eller maler.",
    ],
    how: [
      "Tørr panne på middels varme, eller ovn på 160–180 °C.",
      "Rist hele krydder før de knuses – de holder på aromaen lenger.",
      "Ferdig når det dufter og har fått en gyllen farge.",
    ],
    mistakes: [
      "Å gå fra pannen. Nøtter går fra gylne til brente på sekunder.",
      "Å la dem ligge i den varme pannen. Ettervarmen fortsetter å riste – hell dem over på et fat.",
      "For høy varme gir brent utside og rå innside.",
    ],
    // ikke «avkjøl på rist» (gitter) eller «rist noen runder» (riste shakeren)
    match: word(
      "(?<!på )rist(?:e|er|es|et|ede|a)?(?! (?:noen|godt|posen|så|kraftig|glasset|shakeren))"
    ),
  },
  {
    slug: "brune",
    title: "Brune",
    emoji: "🥩",
    short: "Stekeskorpe er smak – ikke for å «lukke porene».",
    why: [
      "Over ca. 140 °C reagerer proteiner og sukker i overflaten av maten med hverandre. Det er Maillard-reaksjonen, og den gir den dype, ristede smaken vi forbinder med stekt kjøtt, brunede grønnsaker og godt brød.",
      "Vann koker ved 100 °C. Så lenge overflaten er våt, kommer den ikke over den temperaturen, og ingenting brunes. Derfor handler god bruning mest om å få bort fukt: tørr overflate, varm panne og god plass.",
      "Myten om at bruning «lukker porene» og holder på saften stemmer ikke. Vi bruner for smakens skyld.",
    ],
    how: [
      "Tørk kjøttet med tørkepapir og la det få romtemperatur.",
      "Varm pannen godt før fettet og maten går i. Bruk fett som tåler varme.",
      "Ikke rør. Kjøttet slipper pannen av seg selv når skorpen er satt.",
      "Stek i omganger heller enn å fylle pannen.",
    ],
    mistakes: [
      "For mye i pannen. Temperaturen faller, og kjøttet koker i sin egen saft i stedet for å brunes.",
      "Å snu for tidlig – da river du skorpen av.",
      "Å vaske bort smaken. Det brune i bunnen av pannen er gull: kok det løs med vin eller kraft.",
    ],
    // bare verbet («brun kjøttet», «brune det godt»), ikke adjektivet («den brune jevningen»)
    match: word(
      "(?:(?<=^|[.!?]\\s)brun(?= )|brun(?:e|es|er|et)(?= (?:kjøttet|den|dem|det|løken|smøret|på|godt|raskt|i|alle)\\b))|gyllenbrun(?:e|t)?"
    ),
  },
  {
    slug: "frese",
    title: "Frese",
    emoji: "🧅",
    short: "Myk løk og hvitløk i fett er grunnmuren i nesten alt.",
    why: [
      "Når løk freses i fett på middels varme, brytes cellene ned. De skarpe svovelforbindelsene dempes, og sukkeret i løken kommer fram. Løken går fra stikkende og rå til søt og rund.",
      "Fettet gjør også en jobb: mange smaksstoffer løses i fett, ikke i vann. Når du freser krydder, hvitløk og løk først, bærer fettet smaken ut i hele retten.",
      "Frese er ikke det samme som å brune. Vil du ha dyp, søt karamellsmak, må løken få lang tid på lavere varme – se karamellisert løk.",
    ],
    how: [
      "Middels varme, litt fett, og rør innimellom.",
      "En klype salt trekker ut væske, så løken mykner raskere uten å ta farge.",
      "Ferdig når løken er blank og myk – ca. 5–10 minutter.",
    ],
    mistakes: [
      "Hvitløk samtidig med løken. Hvitløk brenner fort og blir bitter – tilsett den det siste minuttet.",
      "For høy varme. Da blir løken brun i kantene og rå i midten.",
    ],
    match: word("fres(?:e|er|es)?"),
    alsoRecipes: ["karamellisert-løk"],
  },
  {
    slug: "kraft",
    title: "Kraft",
    emoji: "🍲",
    short: "Hjemmelaget kraft gir fylde som ingen buljongterning kan.",
    why: [
      "Bein, brusk og skinn inneholder kollagen som blir til gelatin når det småkoker lenge. Gelatinen gir kraften fylde og munnfølelse – det er derfor god kraft stivner i kjøleskapet. Grønnsaker og urter gir aroma.",
      "Vi starter med kaldt vann fordi proteinene da løses ut sakte og flyter opp som skum vi kan fjerne. Og vi lar kraften småkoke, ikke koke: kraftig koking pisker fettet inn i væsken, og kraften blir grumsete og får en talgaktig smak.",
      "Vi salter ikke kraften. Den skal ofte kokes inn senere, og da blir saltet konsentrert. Salt heller retten du bruker den i.",
    ],
    how: [
      "Brun beina og grønnsakene i ovnen først for en mørkere og dypere kraft.",
      "Dekk med kaldt vann, kok opp sakte og skum av.",
      "Småkok uten lokk og sil. Kyllingkraften vår står i 6 timer, grønnsak- og skalldyrkraft rundt en time.",
      "Frys i porsjoner – isbitbrett er perfekt til saus.",
    ],
    mistakes: [
      "Å la den koke kraftig – grumsete kraft.",
      "Å salte for tidlig.",
      "For mye vann. Kraften blir tynn – heller kok den inn etterpå.",
    ],
    match: new RegExp(`kraft(?:en)?(?!${L})`, "iu"),
    alsoRecipes: ["kyllingkraft", "grønnsakskraft", "skalldyrkraft"],
  },
  {
    slug: "redusere",
    title: "Redusere",
    emoji: "🫕",
    short: "Når vannet fordamper, blir smaken sterkere og sausen tykkere.",
    why: [
      "Å redusere er å koke bort vann. Alt som ikke fordamper – smak, sukker, gelatin – blir igjen i mindre væske. Sausen får mer smak og tykner av seg selv, uten mel eller maizena.",
      "Når vi reduserer vin, koker vi også bort den skarpe alkoholsmaken, så bare fruktigheten og syren er igjen.",
    ],
    how: [
      "Bruk en vid kjele eller panne – stor overflate gir raskere fordamping.",
      "La det koke uten lokk og smak underveis.",
      "Ferdig når sausen dekker baksiden av en skje.",
    ],
    mistakes: [
      "Å salte før du reduserer. Saltet blir igjen, og sausen blir for salt.",
      "Å gå fra den. Siste fasen går fort, og sukker kan svi seg i bunnen.",
    ],
    match: word("reduser(?:e|es|t)?|kok(?:e|es)? inn"),
  },
  {
    slug: "jevne",
    title: "Jevne",
    emoji: "🥄",
    short: "Stivelse må koke for å binde – og klumper kommer av dårlig fordeling.",
    why: [
      "Mel og maizena tykner fordi stivelseskornene sveller og binder vann når de varmes opp til rundt 90 °C. Derfor må sausen koke opp etter at du har jevnet – før det skjer ingenting.",
      "Klumper oppstår når stivelsen treffer varm væske og ytterlaget sveller før kornene har fordelt seg. I en roux er melet omhyllet av smør, og i en maizena-jevning er stivelsen rørt ut i kaldt vann. Begge deler sørger for at kornene fordeles før de sveller.",
      "Mel gir en matt, fyldig saus. Maizena gir en blank saus og smaker nøytralt, men tåler ikke lang koking – da blir den tynn igjen.",
    ],
    how: [
      "Roux: smelt smør, rør inn like mye mel og la det surre et par minutter så melsmaken forsvinner. Spe med væske litt om gangen.",
      "Vil du ha mørk saus, som til ribba: la rouxen koke til den er brun. Den får en nøtteaktig smak, men binder litt mindre – så du trenger litt mer.",
      "Maizena: rør ut i litt kaldt vann, visp det inn i sausen og kok opp.",
      "Jevn litt av gangen – sausen tykner også når den kjøles.",
    ],
    mistakes: [
      "Mel eller maizena rett i varm saus – klumper.",
      "Å ikke la sausen koke opp – den tykner ikke, og smaker mel.",
    ],
    // bare verbet («jevn sausen»), ikke adjektivet («jevne biter»)
    match: word(
      "jevne?s? (?:den|det|sausen|suppen|kraften|gryta|gryten|med)|jevning\\p{L}*|roux"
    ),
  },
  {
    slug: "piske",
    title: "Piske og vispe",
    emoji: "🥚",
    short: "Vispen gjør fire jobber: luft, emulsjon, klumpfritt og skånsom oppvarming.",
    why: [
      "Vi pisker i dressinger, sauser, kremer og røre – ikke bare marengs. Hver gang gjør vispen en av fire jobber, og når du vet hvilken, vet du også hva som kan gå galt.",
      {
        heading: "1. Luft – krem, eggehviter, smør og sukker",
        text: "I krem er det fettet som holder på luften: fettkulene slår seg sammen til et nettverk rundt luftboblene. Det fungerer bare når fettet er kaldt og fast. I eggehviter er det proteinene som legger seg rundt luften som en tynn hinne – og fett ødelegger hinnen, så bare en dråpe plomme kan gjøre at hvitene aldri blir stive. Når smør og sukker piskes «hvitt» til formkake og brune pinner, river sukkerkrystallene små luftlommer inn i smøret. Da må smøret være romtemperert: kaldt smør tar ikke imot luft, og smeltet smør holder den ikke.",
      },
      {
        heading: "2. Emulsjon – dressing, smørsaus og majones",
        text: "Olje og vann vil ikke blandes. Når du pisker kraftig mens oljen renner inn i en tynn stråle, deles den i bittesmå dråper som sennep, eggeplomme eller ansjos holder svevende – og dressingen tykner, som til grillspydene og svinefileten. Heller du for fort, rekker ikke dråpene å fordele seg, og det skiller seg. Smørsaus er det samme med smør: kalde terninger, én om gangen, på lav varme. Blir sausen for varm, smelter smøret ut som fett i stedet for å binde den.",
      },
      {
        heading: "3. Skånsom oppvarming av egg",
        text: "Egg stivner av varme. Heller du varm melk eller sitronsaft over eggeplommene mens du pisker, varmes eggene gradvis og jevnt i stedet for å bli eggerøre. Det er derfor vaniljekremen i eplepaien og sitronkremen i vannbakkelsene lages slik. Vaniljekremen tykner ved ca. 84 grader – går den mye over, korner den seg.",
      },
      {
        heading: "4. Klumpfritt – røre og jevning",
        text: "En tykk røre er lettere å piske klumpfri enn en tynn. Derfor rører vi crepesrøren med bare halvparten av melken først, og sper med resten når den er glatt. Samme med jevning til ribba: spe litt og litt, og visp godt mellom hver gang.",
      },
    ],
    how: [
      "Krem: kald krem, kald bolle, og stopp ved myke topper.",
      "Eggehviter: ren bolle uten fett, sukker litt om gangen. Stivpisket betyr at toppene står når du løfter vispen.",
      "Dressing: alt annet først, så oljen i en tynn stråle mens du pisker.",
      "Smørsaus: lav varme og kalde smørterninger, én om gangen.",
      "Varm væske over egg: hell sakte og pisk hele tiden.",
    ],
    mistakes: [
      "Å piske kremen for lenge – den blir grynete og til slutt smør.",
      "Plomme i hvitene. Del eggene i en egen kopp først.",
      "Oljen for fort i dressingen – den skiller seg.",
      "For varm smørsaus – den blir fet og tynn.",
      "Varm væske for fort over eggene – eggerøre i kremen.",
    ],
    // ikke «pensle med pisket egg»
    match: word("pisk(?:e|es|er|et)?(?! egg)|stivpisk\\p{L}*|visp(?:e|es|er|et)?"),
    alsoRecipes: ["majones", "ribbe"],
  },
  {
    slug: "hvile",
    title: "Hvile",
    emoji: "⏳",
    short: "Det viktigste du gjør etter steking – og før kjevling.",
    why: [
      "Når kjøtt varmes, trekker muskelfibrene seg sammen og presser saften mot midten. Skjærer du rett fra pannen, renner den ut på fjøla. Under hvilen jevner temperaturen seg ut, og mer av saften blir værende i kjøttet når du skjærer.",
      "Kjøttet fortsetter også å steke under hvilen. Kjernetemperaturen stiger gjerne 2–5 grader, så ta det ut litt før det er ferdig.",
      "Deig hviler av en annen grunn: glutenet slapper av og melet trekker til seg væske. Hvilt deig er lettere å kjevle og krymper mindre i ovnen.",
    ],
    how: [
      "Små stykker kjøtt: 5–10 minutter. Store steker: 15–30 minutter.",
      "Legg folie løst over – tett folie damper og gjør skorpen myk. Skal svoren være sprø, som på ribba, hviler den uten noe over.",
      "Pai- og pastadeig: minst 30 minutter i kjøleskapet.",
    ],
    mistakes: [
      "Å skjære med en gang.",
      "Å glemme ettervarmen – kjøttet blir mer stekt enn du ville.",
    ],
    match: word("hvile|hvil|hviler|hvilt"),
  },
  {
    slug: "sylte",
    title: "Sylte",
    emoji: "🫙",
    short: "Syre og sødme i balanse – og sprøhet du bestemmer selv.",
    why: [
      "Eddiken gjør to ting: den gir friskhet som løfter fete og tunge retter, og syren gjør at grønnsakene holder seg lenger. Sukkeret runder av syren, så det smaker friskt og ikke bare surt.",
      "Vi heller den varme laken over rå grønnsaker i stedet for å koke dem i laken. Da mykner de litt, men beholder sprøheten. Rødløk blir i tillegg knallrosa – fargestoffet i løken reagerer med syren.",
    ],
    how: [
      "Vår lake: like deler vann, sukker og eddik – f.eks. 1 dl av hver. Eplecidereddik gir en mild, fruktig smak.",
      "Kok opp laken til sukkeret er løst opp, og hell den over grønnsakene i et rent glass.",
      "Avkjøl med lokk på benken, og sett glasset i kjøleskapet. Klar etter et par timer, og holder seg i minst 2 uker.",
      "Smak til med pepperkorn, chili, ingefær – eller anis til jul.",
    ],
    mistakes: [
      "Urent glass. Jo renere glasset er, jo lenger holder det seg – kok det gjerne først.",
    ],
    match: word("sylt(?:e|es|et|ing)|syltelake\\p{L}*"),
    // Oppskrifter som er teknikken, men ikke nevner ordet i stegene
    alsoRecipes: ["syltet-rødløk"],
  },
];

export function getTechnique(slug) {
  return techniques.find((t) => t.slug === slug);
}
