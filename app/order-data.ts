import { menuSections, type MenuItem } from "./menu-data";
import { sitePath } from "./site-path";

export type ReviewSource = {
  label: string;
  platform: string;
  url: string;
  observed: string;
  signal: string;
};

export type DishChoice = {
  id: string;
  label: string;
  options: string[];
  required?: boolean;
};

export type OrderDish = MenuItem & {
  id: string;
  sectionId: string;
  sectionLabel: string;
  sectionNote?: string;
  image: string | null;
  imageAlt: string | null;
  priceCents: number | null;
  orderable: boolean;
  restaurantIntro: string;
  guestSignal: string | null;
  evidence: ReviewSource[];
  choices: DishChoice[];
  aliases: string[];
};

const sources = {
  doordash: {
    label: "Read Kunduz order reviews",
    platform: "DoorDash",
    url: "https://www.doordash.com/store/kunduz-kabab-concord-26342398/",
    observed: "Public page checked August 11, 2026",
    signal:
      "Merchant-listed ordering data and public order reviews identify Qabili Pulau, Muling Pulau, lamb tikka and chicken kabob as heavily ordered dishes.",
  },
  restaurantji: {
    label: "See the restaurant review summary",
    platform: "Restaurantji",
    url: "https://www.restaurantji.com/ca/concord/kunduz-kabab-/",
    observed: "Public page updated March 15, 2026",
    signal:
      "Its review summary repeatedly mentions fragrant Qabili rice, tender meat, kabobs, bolani, generous portions and cooked-to-order preparation.",
  },
  restaurantguru: {
    label: "Open the public review page",
    platform: "Restaurant Guru / Google excerpts",
    url: "https://restaurantguru.com/Kunduz-Kabab-Concord",
    observed: "Public search snapshot checked August 11, 2026",
    signal:
      "Recent Google-attributed excerpts mention Qabili Palaw, kabobs, chapli kabob, mantu, lamb chops and Uzbek plov.",
  },
  roadtrippers: {
    label: "See recent Yelp excerpts",
    platform: "Roadtrippers / Yelp excerpts",
    url: "https://maps.roadtrippers.com/us/concord-ca/food-drink/kunduz-kabab",
    observed: "Public page checked August 11, 2026",
    signal:
      "Recent excerpts describe successful first visits, large portions, friendly staff and food suited to sharing with family and friends.",
  },
} satisfies Record<string, ReviewSource>;

const dishImages: Record<string, string> = {
  Bolani: sitePath("/images/dishes/verified/bolani-supplied-menu.jpg"),
  Manto: sitePath("/images/dishes/verified/manto-supplied-menu.jpg"),
  "Bodinjon Borani": sitePath("/images/dishes/verified/bodinjon-borani-live.jpg"),
  "Tikka Kabob": sitePath("/images/dishes/verified/lamb-tikka-kabob-live.jpg"),
  "Chopan Kabob": sitePath("/images/dishes/verified/chopan-kabob-live.jpg"),
  "Shami Kabob": sitePath("/images/dishes/verified/shami-kabob-live.jpg"),
  "Chicken Kabob": sitePath("/images/dishes/verified/chicken-kabob-live.jpg"),
  "Chapli Kabob": sitePath("/images/dishes/verified/chapli-kabob-supplied-menu.jpg"),
  "Qabili Pallau": sitePath("/images/dishes/verified/qabili-pallau-live.jpg"),
  "Muling Pallau": sitePath("/images/dishes/verified/muling-pallau-live.jpg"),
  "Afghan Burger": sitePath("/images/dishes/verified/afghan-burger-live.jpg"),
  Baklava: sitePath("/images/dishes/verified/baklava-live.jpg"),
};

const dishImageAlts: Record<string, string> = {
  Bolani: "Bolani flatbread from the supplied Kunduz Kabab menu",
  Manto: "Manto dumplings from the supplied Kunduz Kabab menu",
  "Bodinjon Borani": "Bodinjon Borani from the current Kunduz Kabab ordering menu",
  "Tikka Kabob": "Lamb Tikka Kabob from the current Kunduz Kabab ordering menu",
  "Chopan Kabob": "Chopan Kabob with rice from the current Kunduz Kabab ordering menu",
  "Shami Kabob": "Shami Kabob with rice from the current Kunduz Kabab ordering menu",
  "Chicken Kabob": "Chicken Kabob with rice from the current Kunduz Kabab ordering menu",
  "Chapli Kabob": "Chapli Kabob with rice from the supplied Kunduz Kabab menu",
  "Qabili Pallau": "Qabili Pallau from the current Kunduz Kabab ordering menu",
  "Muling Pallau": "Muling Pallau from the current Kunduz Kabab ordering menu",
  "Afghan Burger": "Afghan Burger from the current Kunduz Kabab ordering menu",
  Baklava: "Baklava from the current Kunduz Kabab ordering menu",
};

type EvidenceEntry = {
  restaurantIntro?: string;
  guestSignal: string;
  evidence: ReviewSource[];
};

const evidenceByDish: Record<string, EvidenceEntry> = {
  Bolani: {
    restaurantIntro:
      "You selected Bolani. At Kunduz, this is stuffed Afghan flatbread made for tearing, dipping and sharing. Choose a filling below, then add it to your order.",
    guestSignal:
      "Public review summaries repeatedly name bolani as one of Kunduz’s standout starters, especially alongside generous, cooked-to-order meals.",
    evidence: [sources.restaurantji, sources.roadtrippers],
  },
  Manto: {
    restaurantIntro:
      "You selected Manto: savory beef dumplings finished with yogurt and chana dahl sauce. Kunduz recommends it as a soft, saucy starter to share.",
    guestSignal:
      "A Google-attributed review excerpt specifically recommends Kunduz’s mantu and notes that it can sell out, so availability matters.",
    evidence: [sources.restaurantguru],
  },
  "Qabili Pallau": {
    restaurantIntro:
      "You selected Qabili Pallau: fragrant basmati rice with carrots, raisins and lamb. Kunduz recommends it when you want the classic rice-and-meat plate guests mention most often.",
    guestSignal:
      "Order reviews and public summaries repeatedly point to plentiful portions, fragrant rice and tender lamb. DoorDash also marks this among the most-liked dishes in its current snapshot.",
    evidence: [sources.doordash, sources.restaurantji, sources.restaurantguru],
  },
  "Muling Pallau": {
    restaurantIntro:
      "You selected Muling Pallau, our larger shank-centered rice plate with basmati rice, carrots, raisins and a generous whole lamb or beef shank.",
    guestSignal:
      "Muling appears among Kunduz’s recurring customer favorites and among the most-liked items on the current merchant ordering snapshot.",
    evidence: [sources.doordash, sources.restaurantji],
  },
  "Tikka Kabob": {
    restaurantIntro:
      "You selected Tikka Kabob: lamb cooked over charcoal with our house seasoning. Kunduz recommends it when you want smoke, lamb and rice without guessing.",
    guestSignal:
      "Public order reviews praise the spices and taste, while current ordering data places lamb tikka among Kunduz’s most-liked dishes.",
    evidence: [sources.doordash, sources.restaurantguru, sources.restaurantji],
  },
  "Chicken Kabob": {
    restaurantIntro:
      "You selected Chicken Kabob: charbroiled marinated chicken with the familiar rice-and-salad plate. Kunduz recommends it as an easy first choice from the grill.",
    guestSignal:
      "Chicken kabob appears in public favorites and current merchant ordering data, while broader review evidence consistently praises Kunduz’s kabobs.",
    evidence: [sources.doordash, sources.restaurantji, sources.restaurantguru],
  },
  "Chapli Kabob": {
    restaurantIntro:
      "You selected Chapli Kabob: seasoned ground-beef patties with browned edges and a deeper spice profile than a skewer kabob.",
    guestSignal:
      "A Google-attributed review excerpt singles out Kunduz’s chapli kabob as a favorite and also recommends the mantu.",
    evidence: [sources.restaurantguru],
  },
  "Lamb Chops": {
    restaurantIntro:
      "You selected Lamb Chops: bone-in lamb charbroiled with our house seasoning. Kunduz recommends this richer, hands-on grill plate for lamb lovers.",
    guestSignal:
      "Lamb chops are named positively in a public order review and appear in a Google-attributed recommended-dish list.",
    evidence: [sources.doordash, sources.restaurantguru],
  },
  "Kunduz Combo Plate": {
    restaurantIntro:
      "You selected the Kunduz Combo Plate: a large rice, salad and mixed-kabob order described on our supplied menu for four to seven people.",
    guestSignal:
      "Family platters and Kunduz’s combo plate appear among public customer favorites; recent Yelp excerpts also emphasize sharing with family and friends.",
    evidence: [sources.restaurantji, sources.roadtrippers],
  },
  "Uzbek Plov": {
    restaurantIntro:
      "You selected Uzbek Plov: basmati rice, carrots, raisins, chickpeas and lamb. Kunduz recommends it when you want a rice specialty with chickpeas in the mix.",
    guestSignal:
      "Uzbek plov appears in a Google-attributed recommended-dish list for Kunduz.",
    evidence: [sources.restaurantguru],
  },
};

const categoryEvidence: Partial<Record<string, EvidenceEntry>> = {
  kabobs: {
    guestSignal:
      "Across public sources, guests repeatedly praise Kunduz’s kabobs for seasoning, tenderness and charcoal grilling. This is a category-level signal, not a claim about this exact plate.",
    evidence: [sources.restaurantji, sources.restaurantguru, sources.doordash],
  },
  rice: {
    guestSignal:
      "Rice dishes are a strong Kunduz signal in public reviews, led by Qabili and Muling. This is category-level evidence unless the source names this dish directly.",
    evidence: [sources.restaurantji, sources.restaurantguru, sources.doordash],
  },
};

const choicesByDish: Record<string, DishChoice[]> = {
  Bolani: [
    {
      id: "filling",
      label: "Choose the filling",
      options: ["Leek", "Potato", "Pumpkin"],
      required: true,
    },
  ],
  "Combo Kabob Plate": [
    {
      id: "first-kabob",
      label: "First kabob",
      options: ["Chapli", "Tikka", "Chicken", "Lamb Chops", "Shami"],
      required: true,
    },
    {
      id: "second-kabob",
      label: "Second kabob",
      options: ["Chapli", "Tikka", "Chicken", "Lamb Chops", "Shami"],
      required: true,
    },
  ],
  "Turkish Wrap": [
    {
      id: "protein",
      label: "Choose the kabob",
      options: ["Chicken", "Shami", "Lamb"],
      required: true,
    },
  ],
  Tea: [
    {
      id: "tea",
      label: "Choose the tea",
      options: ["Black tea", "Green tea", "Saffron tea"],
      required: true,
    },
  ],
};

const aliasesByDish: Record<string, string[]> = {
  Bolani: ["bologna", "boloni", "stuffed flatbread"],
  "Qabili Pallau": ["qabili palaw", "qabili pulau", "qabuli", "kabuli pulao", "palau"],
  "Muling Pallau": ["muling palaw", "muling pulau", "muling palau"],
  "Tikka Kabob": ["lamb tikka", "kebab", "kabob"],
};

// The supplied menu names this item "Quail Kabob" but describes ground-beef
// patties. Do not accept a direct order until Kunduz resolves that conflict.
const requiresRestaurantConfirmation = new Set(["Quail Kabob"]);

export function dishId(name: string) {
  return name
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function priceToCents(price: string) {
  if (price === "Ask" || price.includes("/ lb")) return null;
  const match = price.match(/\$([\d.]+)/);
  if (!match) return null;
  return Math.round(Number(match[1]) * 100);
}

function defaultRestaurantIntro(item: MenuItem, sectionLabel: string) {
  const explanation = item.description ?? `Kunduz lists this dish in ${sectionLabel}.`;
  return `You selected ${item.name}. ${explanation} Ask Kunduz what comes with it, what guests mention, or what to know before ordering.`;
}

export const orderMenuItems: OrderDish[] = menuSections.flatMap((section) =>
  section.items.map((item) => {
    const directEvidence = evidenceByDish[item.name];
    const fallbackEvidence = categoryEvidence[section.id];
    const priceCents = priceToCents(item.price);
    const advanceOrder = item.tags?.includes("Advance order") ?? false;
    const requiresCall = requiresRestaurantConfirmation.has(item.name);

    return {
      ...item,
      id: dishId(item.name),
      sectionId: section.id,
      sectionLabel: section.label,
      sectionNote: section.note,
      image: dishImages[item.name] ?? null,
      imageAlt: dishImageAlts[item.name] ?? null,
      priceCents,
      orderable: priceCents !== null && !advanceOrder && !requiresCall,
      restaurantIntro: directEvidence?.restaurantIntro ?? defaultRestaurantIntro(item, section.label),
      guestSignal: directEvidence?.guestSignal ?? fallbackEvidence?.guestSignal ?? null,
      evidence: directEvidence?.evidence ?? fallbackEvidence?.evidence ?? [],
      choices: choicesByDish[item.name] ?? [],
      aliases: aliasesByDish[item.name] ?? [],
    };
  }),
);

export const orderDishById = new Map(orderMenuItems.map((item) => [item.id, item]));

export function dishMatchesQuery(item: OrderDish, query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return true;
  return [
    item.name,
    item.native,
    item.description,
    item.sectionLabel,
    ...item.aliases,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase()
    .includes(normalized);
}
