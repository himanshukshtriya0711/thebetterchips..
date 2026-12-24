// Everything here comes from the client's site, brand deck and packaging draft (December 2026). Check with them before adding claims.
// Left out on purpose, following the FSSAI notes in their draft: "Rich in fibre" (the lab result supports "Source of"),
// "Trans fat free" (0.20 g is not below the 0.2 g limit), "Sugar free" and "Cholesterol free".
export const CONTACT = {
  email: "contact@betterchips.shop",
  phones: ["+91 84170 64243", "+91 91404 97097", "+91 88407 43434"],
  instagram: "https://www.instagram.com/thebetterchips.shop",
};
export const SAMPLES = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Sample request")}`;

export const LINKS = [
  ["Why TBC", "#why-tbc"],
  ["Process", "#process"],
  ["Products", "/products"],
  ["Videos", "#reels"],
  ["For business", "#business"],
  ["Questions", "#questions"],
] as const;

/** Delivery charge per order in rupees (0 for free). Online payment opens once this and the pack price are set. */
export const DELIVERY = null as number | null;

/** The three flavours. Set `price` in rupees (for example 60) as soon as the client gives it; until then the site says "Price on request". */
export const FLAVOURS = [
  {
    slug: "amdavadi-style",
    name: "Amdavadi Style",
    kind: "Lightly salted long banana chips",
    line: "The classic",
    text: "Inspired by the farsaan stalls of Ahmedabad. Raw bananas cut into long, elegant strips, fried in rice bran oil and finished with a pinch of rock salt: a clean, golden crunch with the pure flavour of banana.",
    points: ["Only three ingredients", "Source of dietary fibre", "100% rice bran oil", "Mild, everyone likes it"],
    profile: "Salted, mild",
    price: null as number | null,
    image: "/img/pack.webp",
    placeholder: false,
    theme: "amdavadi",
    main: ["Raw green bananas", "Rice bran oil", "Rock salt"],
    ingredients: "Raw green bananas, rice bran oil, edible common salt (rock salt).",
    contains: "",
  },
  {
    slug: "punjabi-peri-pauna",
    name: "Punjabi Peri Pauna",
    kind: "Peri-peri masala long banana chips",
    line: "The punchy one",
    text: "Punjabi swagger meets peri-peri heat. The same long, golden chip, dusted with a fiery-tangy masala blend: bold, zesty and made for people who want their snack with attitude.",
    points: ["Fiery, tangy masala", "Long cut holds the spice", "100% rice bran oil", "Good with chai or a movie"],
    profile: "Peri-peri, bold",
    price: null as number | null,
    image: "/img/pack-peri-pauna.webp",
    placeholder: true,
    theme: "peri",
    main: ["Raw banana", "Rice bran oil", "Peri-peri seasoning"],
    ingredients: "Raw banana (61%), edible vegetable oil (rice bran oil), peri-peri seasoning (7%) [spices and condiments (red chilli, paprika, garlic powder, onion powder, black pepper, oregano, ginger), iodised salt, sugar, maltodextrin, acidity regulator (INS 330), hydrolysed vegetable protein (soya), yeast extract, anticaking agent (INS 551), natural and nature-identical flavouring substances].",
    contains: "Contains soya.",
  },
  {
    slug: "rajwadi-tadka",
    name: "Rajwadi Tadka",
    kind: "Tangy tadka masala long banana chips",
    line: "The bold one",
    text: "The same long, golden chip, tossed in a warm, tangy North Indian tadka masala. Bright spice up front, banana sweetness underneath: a bolder bite for those who like their snacks with a little fire.",
    points: ["Pepper, amchur and haldi", "Long cut holds the spice", "100% rice bran oil", "Made for tea time"],
    profile: "Tangy masala",
    price: null as number | null,
    image: "/img/pack-rajwadi.webp",
    placeholder: true,
    theme: "rajwadi",
    main: ["Raw green bananas", "Rice bran oil", "Rock salt", "Tadka masala"],
    ingredients: "Raw green bananas, rice bran oil, edible common salt (rock salt), spices and condiments (black pepper, dry mango powder, turmeric powder).",
    contains: "",
  },
] as const;
export type Flavour = (typeof FLAVOURS)[number];

/** True for every pack. */
export const PACK_FACTS = {
  grams: 60,
  pouch: "60 g resealable pouch",
  life: "6+ months",
  storage: "Store cool and dry, away from direct sunlight.",
  allergens: "Made in a facility that also processes peanuts, tree nuts (cashew, almond), soy, sesame seeds and milk solids. May contain traces.",
};

/** Lab report 820261016FP026, per 100 g of the plain chips. The per-pack column is worked out from this: the one printed in the deck was calculated for 75 g, not 60 g. */
export const NUTRITION: [name: string, per100: number | null, unit: string, limit?: string, part?: boolean][] = [
  ["Energy", 573.09, "kcal"],
  ["Total fat", 39.45, "g"],
  ["Saturated fat", 9.37, "g", undefined, true],
  ["Trans fat", 0.2, "g", undefined, true],
  ["Monounsaturated fat", 17.39, "g", undefined, true],
  ["Polyunsaturated fat", 12.5, "g", undefined, true],
  ["Cholesterol", null, "mg", "Below 1.0 mg"],
  ["Carbohydrate", 51.06, "g"],
  ["Total sugar", null, "g", "Below 1.0 g", true],
  ["Dietary fibre", 4.19, "g"],
  ["Protein", 3.45, "g"],
  ["Sodium", 284.43, "mg"],
  ["Calcium", 18.46, "mg"],
  ["Iron", 3.79, "mg"],
];

/** Not sold through the cart: these open an email. */
export const OFFERS = [
  {
    theme: "sample",
    name: "Taste it first",
    line: "We’ll get back to you shortly",
    kind: "Samples for your team",
    points: ["For offices, hotels, airlines and stores", "Email your name, phone number and needs", "All three flavours to choose from"],
    action: "Request samples",
    href: SAMPLES,
  },
  {
    theme: "bulk",
    name: "Snacking at scale",
    line: "Pan-India delivery",
    kind: "Bulk, retail and gifting packs",
    points: ["Other pack sizes on request", "Three-flavour combos for festive hampers", "Order quantities agreed with our trade team"],
    action: "Ask for the rate card",
    href: `mailto:${CONTACT.email}?subject=${encodeURIComponent("Rate card for bulk and retail orders")}`,
  },
] as const;
export type Offer = (typeof OFFERS)[number];

export const STORY = "For decades, banana chips stood still: the same palm oil, the same round slices, the same plain packaging. TBC began with one question: what if we made them genuinely better?";

export const ROOTS = {
  title: "Proudly from Uttar Pradesh",
  text: "We’re a young, founder-led brand from Uttar Pradesh, home of Awadh’s hospitality, where the guest is served the best. Our growth means more work for local farmers, packers and transporters.",
  mission: "To bring the authentic taste of farsaan to the desk of every Indian, and to the shelf of every shopper who values quality.",
  values: [
    ["Respect tradition", "The familiar crunch and honest flavour stay intact. Authentic taste is our starting point."],
    ["Better ingredients", "Rice bran oil replaces palm oil, with no added preservatives in any flavour."],
    ["Modern design", "A distinctive long chip in a premium resealable pouch."],
  ],
};

export const BELIEFS = [
  { title: "No palm oil", text: "Every chip is fried in 100% rice bran oil. Its neutral taste lets the banana speak for itself.", image: "banana", src: "/img/fruit/banana-large.webp", w: 1200, h: 676 },
  { title: "Clean label", text: "No added preservatives. Amdavadi Style is just raw green bananas, rice bran oil and rock salt.", image: "spinach", src: "/img/fruit/spinach-large.webp", w: 1400, h: 776 },
  { title: "The long chip", text: "A longer cut means a bolder crunch and more flavour in every bite.", image: "pile", src: "/img/real/pile.webp", w: 1300, h: 587 },
  { title: "Stays fresh", text: "A 60 g resealable pouch that’s easy to carry and easy to share. Shelf life: 6+ months.", image: "pack", src: "/img/pack.webp", w: 836, h: 1280 },
];

export const STEPS = [
  { title: "Grown responsibly", text: "We partner with trusted growers who share our values of quality and environmental stewardship." },
  { title: "Cut long", text: "Cut lengthwise, in the Amdavadi farsaan tradition." },
  { title: "Fried in rice bran oil", text: "100% rice bran oil, never palm oil, until crisp and golden." },
  { title: "Seasoned and packed", text: "Rock salt for Amdavadi Style, a masala for the other two, then into a resealable pouch." },
];

export const BUSINESS = [
  ["Modern retail", "Shelf-ready displays, shelf-talkers and tasting days, planned together for your launch."],
  ["Airlines", "Lightweight, shelf-stable 60 g pouches for in-flight service."],
  ["Hospitality", "For mini-bars, buffets, cafes and food courts, next to tea, coffee and cold drinks."],
  ["Corporate catering", "Snacks for employee cafeterias, meetings and corporate events."],
  ["Gifting", "Three-flavour combos for Diwali, Eid, Holi and corporate hampers."],
];

export const FAQS = [
  ["Which oil do you use?", "100% rice bran oil in all three flavours. Never palm oil."],
  ["Which flavours can I get?", "Amdavadi Style is lightly salted and mild. Punjabi Peri Pauna is a bold peri-peri. Rajwadi Tadka is a tangy masala with black pepper, dry mango and turmeric."],
  ["Are there added preservatives?", "No, not in any flavour. Amdavadi Style has only three ingredients. The full list for each flavour is on its product page."],
  ["Do the chips contain allergens?", `Punjabi Peri Pauna contains soya. ${PACK_FACTS.allergens.replace("Made", "All our chips are made")}`],
  ["How long do they keep?", `The shelf life is 6+ months. ${PACK_FACTS.storage} The pouch reseals after opening.`],
  ["Do you supply in bulk?", "Yes, with pan-India delivery. Email us for the rate card, other pack sizes and gifting packs."],
  ["How do I get samples?", "Email us with your name, phone number and what you need. We’ll get back to you shortly."],
];

/** Clips from the brand's Instagram, in public/video. */
export const REELS = [
  { name: "review", title: "A bonfire review", text: "By @rajeevdas_on_adv" },
  { name: "office", title: "Awkward for some", text: "Preservatives and palm oil meet our pack" },
  { name: "mountains", title: "Up in the mountains", text: "The pack puffed up on the way" },
  { name: "diwali", title: "Something better for Diwali", text: "Skip the usual gift box" },
  { name: "marketing", title: "No place is safe", text: "From our founder’s marketing" },
];

/** Photos by other people, used under these licences. The licences ask for this credit, so keep it on the site. */
export const CREDITS = [
  ["Bananas", "Justus Blümer", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Bananas_(white_background).jpg"],
  ["Logs in the chulha", "Leon Bovenkerk", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:A_simple_campfire.jpg"],
  ["Flames, photo 1", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(14544).jpg"],
  ["Flames, photo 2", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(19774).jpg"],
  ["Flames, photo 3", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(22347).jpg"],
  ["Flames, photo 4", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(58060).jpg"],
  ["Flames, photo 5", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(69177).jpg"],
  ["Flames, photo 6", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(91010).jpg"],
];
