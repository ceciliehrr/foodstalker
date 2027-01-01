// Theme configuration for seasonal easter egg pages
// The key is the URL path (e.g., "jul" creates /jul/ route)
// The value contains all theme-specific settings
import tacoEmoji from "../assets/tema/taco.svg";
import partyPopperEmoji from "../assets/tema/party-popper-noto.svg";
import juletreEmoji from "../assets/tema/juletre.svg";
import sitronEmoji from "../assets/tema/lemon.svg";
import hostEmoji from "../assets/tema/fallen-leaf.svg";

// Sesongtemaet som fremheves på forsiden (snarveiraden). Bytt når sesongen skifter.
export const activeTheme = "sitron";

// Pynten på streken under menyen på forsiden: "nisse" (jul), "fyrverkeri" (nyttår) eller null.
export const frontDecoration = "fyrverkeri";

export const themes = {
  jul: {
    keyword: "jul",
    title: "Juleoppskrifter",
    titleEn: "Christmas recipes",
    description:
      "Opplev den beste julematen med våre utvalgte juleoppskrifter. Fra tradisjonell ribbe til julebakst – alt du trenger for en perfekt jul.",
    emoji: juletreEmoji,
    // Snarveikortet på forsiden ("Utforsk mer")
    shortcut: "Juleoppskrifter",
    shortcutEn: "Christmas recipes",
    shortcutEmoji: "🎄",
    dividerText: "God jul!",
    introText: "",
    descriptionEn:
      "Discover the best Christmas food with our chosen Christmas recipes. From traditional pork belly to Christmas baking – everything you need for a perfect Christmas.",
    dividerTextEn: "Merry Christmas!",
    introTextEn: "",
  },
  senior: {
    keyword: "senior",
    title: "Senior Oppskrifter",
    titleEn: "Senior recipes",
    description:
      "Oppdag deilige og enkle oppskrifter for seniorer. Perfekte for alle som ønsker å lage sunne og smakfulle måltider.",
    emoji: partyPopperEmoji,
    dividerText: "Gratulerer med 40 år, Petter",
    descriptionEn:
      "Discover delicious, easy recipes for seniors. Perfect for anyone who wants to cook healthy, tasty meals.",
    dividerTextEn: "Happy 40th birthday, Petter",
    introTextEn:
      "Welcome to recipes for the more experienced – for you who know that food tastes best when you've lived long enough to have tasted most things. Here you'll find dishes that are kind to the teeth, good for the soul, mildly spiced and a little old-fashioned in style (but never past their sell-by date). We've gathered our best recipes that take both digestion and nostalgia into account. Enjoy!",
    introText:
      "Velkommen til oppskrifter for eldre – for deg som vet at mat smaker best når man har levd lenge nok til å ha smakt det meste. Her finner du retter som er snille med tennene, gode for sjelen, passe krydret og litt gamle i stilen (men aldri på dato). Vi har samlet våre beste oppskrifter som tar hensyn til både fordøyelsen og nostalgien. Velbekomme!",
  },
  sitron: {
    keyword: "sitron",
    title: "Sitronoppskrifter",
    titleEn: "Lemon recipes",
    description:
      "Amalfisitroner er i sesong og kan kjøpes i butikken i januar og februar, lag noe godt med sitroner.",
    emoji: sitronEmoji,
    // Snarveikortet på forsiden ("Utforsk mer")
    shortcut: "Sitronsesong",
    shortcutEn: "Lemon season",
    shortcutEmoji: "🍋",
    dividerText: "Sitronoppskrifter",
    descriptionEn:
      "Amalfi lemons are in season and in the shops in January and February – make something delicious with lemons.",
    dividerTextEn: "Lemon recipes",
    introTextEn:
      "Amalfi lemons are in season and in the shops in January and February – make something delicious with lemons.",
    introText:
      "Amalfisitroner er i sesong og kan kjøpes i butikken i januar og februar, lag noe godt med sitroner.",
  },
  grill: {
    keyword: ["grill", "grillmat"],
    title: "Grill Oppskrifter",
    titleEn: "Grill recipes",
    description:
      "Grillsesongen er her! Oppdag våre beste grilloppskrifter for å imponere familie og venner med saftige og smakfulle retter.",
    emoji: tacoEmoji,
    dividerText: "Grill Oppskrifter",
    descriptionEn:
      "Barbecue season is here! Discover our best barbecue recipes to impress family and friends with juicy, flavourful dishes.",
    dividerTextEn: "Grill recipes",
    introTextEn:
      "Barbecue season is here! Discover our best barbecue recipes to impress family and friends with juicy, flavourful dishes.",
    introText:
      "Grillsesongen er her! Oppdag våre beste grilloppskrifter for å imponere familie og venner med saftige og smakfulle retter.",
  },
  host: {
    keyword: "høst",
    title: "Høstoppskrifter",
    titleEn: "Autumn recipes",
    description:
      "Høsten er her! Varmende supper, gryter og bakst med sesongens beste råvarer – sopp, epler, rotgrønnsaker og vilt.",
    emoji: hostEmoji,
    // Snarveikortet på forsiden ("Utforsk mer")
    shortcut: "Høstoppskrifter",
    shortcutEn: "Autumn recipes",
    shortcutEmoji: "🍂",
    dividerText: "Høstoppskrifter",
    descriptionEn:
      "Autumn is here! Warming soups, stews and baking with the season's best produce – mushrooms, apples, root vegetables and game.",
    dividerTextEn: "Autumn recipes",
    introTextEn:
      "Autumn is here! Light some candles and enjoy warming soups, stews and baking made with the season's best produce – mushrooms, apples, root vegetables and game.",
    introText:
      "Høsten er her! Tenn noen lys og kos deg med varmende supper, gryter og bakst laget av sesongens beste råvarer – sopp, epler, rotgrønnsaker og vilt.",
  },
};

// Helper function to get theme by slug or return null if not found
export function getTheme(slug) {
  return themes[slug] || null;
}

// Helper function to get all theme slugs for getStaticPaths
export function getAllThemeSlugs() {
  return Object.keys(themes);
}
