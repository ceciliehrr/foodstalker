// Grunnoppskrifter: byggeklosser som brukes i mange andre oppskrifter.
// Vises på /grunnoppskrifter, gruppert. «Brukes i» regnes ut automatisk fra lenker
// i andre oppskrifter (se src/utils/recipeLinks.js) — legg bare til id-en her.

export const baseRecipeGroups = [
  {
    title: "Kraft",
    emoji: "🍲",
    why: "Bunnen i supper, sauser og gryter. Hjemmelaget kraft har gelatin fra beina, og det gir en fylde ingen buljongterning klarer.",
    ids: ["kyllingkraft", "grønnsakskraft", "skalldyrkraft"],
  },
  {
    title: "Sauser og kremer",
    emoji: "🥣",
    why: "Lag gjerne dobbel porsjon. Mange holder seg flere dager i kjøleskapet og løfter alt fra pasta til grønnsaker.",
    ids: [
      "tomatsaus",
      "rødvinssaus",
      "majones",
      "parmesankrem",
      "sjokoladesaus",
      "saltkaramellsaus",
    ],
  },
  {
    title: "Krydder og pastaer",
    emoji: "🌶️",
    why: "Hjemmeblandet krydder har mer aroma enn ferdige poser, og du bestemmer selv salt og styrke.",
    ids: ["tacokrydder", "karripulver", "red-curry-paste", "sriracha"],
  },
  {
    title: "Smaksbomber",
    emoji: "🫙",
    why: "Syre, sødme og umami på glass. Små mengder som gjør en enkel rett komplett.",
    ids: ["syltet-rødløk", "karamellisert-løk", "ramslokpuré", "parmesanchips"],
  },
  {
    title: "Sirup",
    emoji: "🍯",
    why: "Fang sesongen på flaske – til drinker, desserter og pannekaker.",
    ids: ["granskuddsirup", "rabarbrasirup", "multesirup"],
  },
  {
    title: "Deig og brød",
    emoji: "🍞",
    why: "Når du kan grunndeigene, kan du lage brød, pasta og burgerbrød uten å kjøpe noe ferdig.",
    ids: [
      "pasta",
      "pannebrød",
      "yoghurtbrød",
      "hamburgerbrød",
      "eltefrie-rundstykker",
    ],
  },
];
