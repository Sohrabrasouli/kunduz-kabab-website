import { menuSections, type MenuItem } from "./menu-data";
import finalMenuCopy from "./final-menu-copy.json";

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
  imagePosition: string;
  recommendation: string | null;
  priceCents: number | null;
  orderable: boolean;
  restaurantIntro: string;
  guestSignal: string | null;
  evidence: ReviewSource[];
  choices: DishChoice[];
  aliases: string[];
};

type FinalMenuCopy = {
  description: string;
  served_with: string;
};

const finalCopyByDish = finalMenuCopy as Record<string, FinalMenuCopy>;

// Aman approved this new restaurant-photo set. Every assignment below was
// checked against the complete 71-file contact sheet and the independent menu
// audit. Alternate angles are intentionally not relabeled as other dishes.
const approvedDishPhotos: Partial<
  Record<string, { src: string; alt: string; position?: string }>
> = {
  Bolani: {
    src: "/images/aman-menu/bolani.jpg",
    alt: "Kunduz Kabab Bolani with yogurt",
  },
  Manto: {
    src: "/images/aman-menu/manto.jpg",
    alt: "Kunduz Kabab Manto finished with yogurt and chana dahl",
  },
  "Bodinjon Borani": {
    src: "/images/aman-menu/bodinjon-borani.jpg",
    alt: "Kunduz Kabab Bodinjon Borani with garlic yogurt and mint",
  },
  Aush: {
    src: "/images/aman-menu/aush.jpg",
    alt: "A bowl of Aush photographed at Kunduz Kabab",
  },
  "Chicken Vegetable Soup": {
    src: "/images/aman-menu/chicken-vegetable-soup.jpg",
    alt: "Chicken vegetable soup photographed at Kunduz Kabab",
  },
  "Italian Salad": {
    src: "/images/aman-menu/italian-salad.jpg",
    alt: "Kunduz Kabab Italian salad",
  },
  "Tikka Kabob": {
    src: "/images/aman-menu/tikka-kabob.jpg",
    alt: "Kunduz Kabab lamb Tikka skewers",
  },
  "Combo Kabob Plate": {
    src: "/images/aman-menu/combo-kabob-plate.jpg",
    alt: "An example Kunduz Combo Kabob Plate with chicken and lamb",
  },
  "Chopan Kabob": {
    src: "/images/aman-menu/chopan-kabob.jpg",
    alt: "Kunduz Kabab Chopan Kabob with rice and salad",
  },
  Chainaki: {
    src: "/images/aman-menu/chainaki.jpg",
    alt: "Kunduz Kabab Chainaki served from a clay teapot",
  },
  "Shami Kabob": {
    src: "/images/aman-menu/shami-kabob.jpg",
    alt: "Kunduz Kabab Shami Kabob with rice and salad",
  },
  "Chicken Kabob": {
    src: "/images/aman-menu/chicken-kabob.jpg",
    alt: "Kunduz Kabab Chicken Kabob with rice and salad",
  },
  "Fried Fish": {
    src: "/images/aman-menu/fried-fish.jpg",
    alt: "Kunduz Kabab whole Fried Fish",
  },
  "Chapli Kabob": {
    src: "/images/aman-menu/chapli-kabob.jpg",
    alt: "Kunduz Kabab Chapli Kabob with rice",
  },
  "Kunduz Combo Plate": {
    src: "/images/aman-menu/kunduz-combo-plate.jpg",
    alt: "Kunduz Combo Plate with rice and assorted kabobs",
  },
  "Qabili Pallau": {
    src: "/images/aman-menu/qabili-pallau.jpg",
    alt: "Kunduz Kabab Qabili Pallau with lamb, carrots and raisins",
  },
  "Muling Pallau": {
    src: "/images/aman-menu/muling-pallau.jpg",
    alt: "Kunduz Kabab Muling Pallau with a whole shank",
  },
  "Lamb / Mutton Shinwari Karahi": {
    src: "/images/aman-menu/lamb-shinwari-karahi.jpg",
    alt: "Lamb Shinwari Karahi photographed at Kunduz Kabab",
  },
  "Chicken Shinwari Karahi": {
    src: "/images/aman-menu/chicken-shinwari-karahi.jpg",
    alt: "Chicken Shinwari Karahi photographed at Kunduz Kabab",
  },
  Firni: {
    src: "/images/aman-menu/firni.jpg",
    alt: "Kunduz Kabab Firni topped with pistachios",
  },
  "Sheer Yakh": {
    src: "/images/aman-menu/sheer-yakh.jpg",
    alt: "Kunduz Kabab Sheer Yakh",
  },
  Baklava: {
    src: "/images/aman-menu/baklava.jpg",
    alt: "Baklava photographed at Kunduz Kabab",
  },
  "Yogurt Drink": {
    src: "/images/aman-menu/yogurt-drink.jpg",
    alt: "Kunduz Kabab Yogurt Drink",
  },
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

// Public guest evidence remains separate from the owner-approved photography.
// A photograph supports recognition; it is never treated as review evidence.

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
      "You selected Chicken Kabob: charbroiled marinated chicken with the familiar rice-and-salad plate. It is a straightforward grill choice when you want chicken, rice and salad.",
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

// These fixed-price items carry unresolved source conflicts or missing serving
// details. Keep them visible, but do not accept a direct order until Kunduz
// resolves the corresponding owner-review note.
const requiresRestaurantConfirmation = new Set([
  "Aush",
  "Tikka Kabob",
  "Combo Kabob Plate",
  "Quail Kabob",
  "Cheese Burger",
]);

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
    const finalCopy = finalCopyByDish[item.name];
    const customerItem = {
      ...item,
      description: finalCopy?.description ?? item.description,
    };
    const photo = approvedDishPhotos[item.name];
    const directEvidence = evidenceByDish[item.name];
    const fallbackEvidence = categoryEvidence[section.id];
    const priceCents = priceToCents(item.price);
    const advanceOrder = item.tags?.includes("Advance order") ?? false;
    const requiresCall = requiresRestaurantConfirmation.has(item.name);

    return {
      ...customerItem,
      id: dishId(item.name),
      sectionId: section.id,
      sectionLabel: section.label,
      sectionNote: section.note,
      image: photo?.src ?? null,
      imageAlt: photo?.alt ?? null,
      imagePosition: photo?.position ?? "center",
      recommendation: finalCopy?.served_with ?? null,
      priceCents,
      orderable: priceCents !== null && !advanceOrder && !requiresCall,
      restaurantIntro:
        directEvidence?.restaurantIntro ?? defaultRestaurantIntro(customerItem, section.label),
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
