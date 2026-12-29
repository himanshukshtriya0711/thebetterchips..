// What the site says until it is changed in the admin panel (/admin). Saved changes live in the database and win over this file.
// Everything here comes from the client's site, brand deck and packaging draft (December 2026). Check with them before adding claims.
// Left out on purpose, following the FSSAI notes in their draft: "Rich in fibre" (the lab result supports "Source of"),
// "Trans fat free" (0.20 g is not below the 0.2 g limit), "Sugar free" and "Cholesterol free".
const CONTACT = {
  email: "contact@betterchips.shop",
  phones: ["+91 84170 64243","+91 88407 43434"],
  /** Orders from the cart go here. Empty: the cart leads to the checkout, or to email while prices are missing. */
  whatsapp: "+91 88407 43434",
  instagram: "https://www.instagram.com/thebetterchips.shop",
};

export const LINKS = [
  ["Why TBC", "#why-tbc"],
  ["Process", "#process"],
  ["Products", "/products"],
  ["Videos", "#reels"],
  ["For business", "#business"],
  ["Questions", "#questions"],
] as const;

/** Colours a flavour can have on its card and page. */
export const THEMES = { amdavadi: "Orange", peri: "Red", rajwadi: "Green", plum: "Plum", ocean: "Blue" } as const;
export type Theme = keyof typeof THEMES;
export type Flavour = {
  /** Its address: /products/<slug>. Set once, when the flavour is added. */
  slug: string;
  theme: Theme;
  name: string;
  kind: string;
  line: string;
  text: string;
  points: string[];
  profile: string;
  /** In rupees. While it is null the site says "Price on request". */
  price: number | null;
  /** Comes from the stock switches in the admin panel. */
  soldOut: boolean;
  image: string;
  /** Shows "Early pack design" under the photo. */
  placeholder: boolean;
  main: string[];
  ingredients: string;
  contains: string;
  /** The lab results are for exactly this flavour. */
  tested: boolean;
  /** Empty: made from the name and kind. */
  seo: { title: string; description: string };
};

const FLAVOURS: Flavour[] = [
  {
    slug: "amdavadi-style",
    name: "Amdavadi Style",
    kind: "Lightly salted long banana chips",
    line: "The classic",
    text: "Inspired by the farsaan stalls of Ahmedabad. Raw bananas cut into long, elegant strips, fried in rice bran oil and finished with a pinch of rock salt: a clean, golden crunch with the pure flavour of banana.",
    points: ["Only three ingredients", "Source of dietary fibre", "100% rice bran oil", "Mild, everyone likes it"],
    profile: "Salted, mild",
    price: null,
    soldOut: false,
    image: "/img/pack.webp",
    placeholder: false,
    theme: "amdavadi",
    main: ["Raw green bananas", "Rice bran oil", "Rock salt"],
    ingredients: "Raw green bananas, rice bran oil, edible common salt (rock salt).",
    contains: "",
    tested: true,
    seo: { title: "", description: "" },
  },
  {
    slug: "punjabi-peri-pauna",
    name: "Punjabi Peri Pauna",
    kind: "Peri-peri masala long banana chips",
    line: "The punchy one",
    text: "Punjabi swagger meets peri-peri heat. The same long, golden chip, dusted with a fiery-tangy masala blend: bold, zesty and made for people who want their snack with attitude.",
    points: ["Fiery, tangy masala", "Long cut holds the spice", "100% rice bran oil", "Good with chai or a movie"],
    profile: "Peri-peri, bold",
    price: null,
    soldOut: false,
    image: "/img/pack-peri-pauna.webp",
    placeholder: true,
    theme: "peri",
    main: ["Raw banana", "Rice bran oil", "Peri-peri seasoning"],
    ingredients: "Raw banana (61%), edible vegetable oil (rice bran oil), peri-peri seasoning (7%) [spices and condiments (red chilli, paprika, garlic powder, onion powder, black pepper, oregano, ginger), iodised salt, sugar, maltodextrin, acidity regulator (INS 330), hydrolysed vegetable protein (soya), yeast extract, anticaking agent (INS 551), natural and nature-identical flavouring substances].",
    contains: "Contains soya.",
    tested: false,
    seo: { title: "", description: "" },
  },
  {
    slug: "rajwadi-tadka",
    name: "Rajwadi Tadka",
    kind: "Tangy tadka masala long banana chips",
    line: "The bold one",
    text: "The same long, golden chip, tossed in a warm, tangy North Indian tadka masala. Bright spice up front, banana sweetness underneath: a bolder bite for those who like their snacks with a little fire.",
    points: ["Pepper, amchur and haldi", "Long cut holds the spice", "100% rice bran oil", "Made for tea time"],
    profile: "Tangy masala",
    price: null,
    soldOut: false,
    image: "/img/pack-rajwadi.webp",
    placeholder: true,
    theme: "rajwadi",
    main: ["Raw green bananas", "Rice bran oil", "Rock salt", "Tadka masala"],
    ingredients: "Raw green bananas, rice bran oil, edible common salt (rock salt), spices and condiments (black pepper, dry mango powder, turmeric powder).",
    contains: "",
    tested: false,
    seo: { title: "", description: "" },
  },
];

/** True for every pack. */
const PACK_FACTS = {
  grams: 60,
  pouch: "60 g resealable pouch",
  life: "6+ months",
  storage: "Store cool and dry, away from direct sunlight.",
  allergens: "Made in a facility that also processes peanuts, tree nuts (cashew, almond), soy, sesame seeds and milk solids. May contain traces.",
};

/** Lab report 820261016FP026, per 100 g of the plain chips. The per-pack column is worked out from this: the one printed in the deck was calculated for 75 g, not 60 g. */
const NUTRITION: { name: string; amount: number | null; unit: string; limit: string; part: boolean }[] = [
  { name: "Energy", amount: 573.09, unit: "kcal", limit: "", part: false },
  { name: "Total fat", amount: 39.45, unit: "g", limit: "", part: false },
  { name: "Saturated fat", amount: 9.37, unit: "g", limit: "", part: true },
  { name: "Trans fat", amount: 0.2, unit: "g", limit: "", part: true },
  { name: "Monounsaturated fat", amount: 17.39, unit: "g", limit: "", part: true },
  { name: "Polyunsaturated fat", amount: 12.5, unit: "g", limit: "", part: true },
  { name: "Cholesterol", amount: null, unit: "mg", limit: "Below 1.0 mg", part: false },
  { name: "Carbohydrate", amount: 51.06, unit: "g", limit: "", part: false },
  { name: "Total sugar", amount: null, unit: "g", limit: "Below 1.0 g", part: true },
  { name: "Dietary fibre", amount: 4.19, unit: "g", limit: "", part: false },
  { name: "Protein", amount: 3.45, unit: "g", limit: "", part: false },
  { name: "Sodium", amount: 284.43, unit: "mg", limit: "", part: false },
  { name: "Calcium", amount: 18.46, unit: "mg", limit: "", part: false },
  { name: "Iron", amount: 3.79, unit: "mg", limit: "", part: false },
];

/** Not sold through the cart: the button opens an email. */
const BULK = {
  theme: "bulk",
  name: "Snacking at scale",
  line: "Pan-India delivery",
  kind: "Bulk, retail and gifting packs",
  points: ["Other pack sizes on request", "Three-flavour combos for festive hampers", "Order quantities agreed with our trade team"],
  action: "Ask for the rate card",
};
export type Offer = typeof BULK;

const STORY = "For decades, banana chips stood still: the same palm oil, the same round slices, the same plain packaging. TBC began with one question: what if we made them genuinely better?";

/** Text: a new line starts a paragraph, ** around words makes them bold, and a paragraph under 60 letters is shown large. */
const ROOTS = {
  title: "Proudly from Uttar Pradesh.",
  tagline: "Inspired by India’s snacking traditions.",
  text: [
    "We’re a young, founder-led brand from Uttar Pradesh, a state known for its rich food culture and Awadh’s tradition of hospitality, where guests are always served the best.",
    "But somewhere along the way, we felt traditional Indian snacking stopped getting the attention it deserved. Familiar favourites were being treated as ordinary, with little effort to rethink their ingredients, presentation or place in modern lifestyles.",
    "We thought it was time someone took traditional snacking seriously. So, we decided to do it ourselves.",
    "And that’s how The Better Chips began.",
    "We’re starting with our signature product — **long-cut banana chips**, inspired by traditional farsaan and brought to life with a contemporary twist. But this is only the beginning. We have many more exciting products and flavours in the pipeline, all rooted in India’s diverse snacking culture.",
  ].join("\n"),
  mission: "Our ambition is simple: to bring the authentic taste of farsaan to the desk of every Indian and to the shelves of every shopper who values quality.",
  growth: "As we grow, we also hope to create more opportunities for local farmers, packers, transporters and the communities that help bring our products to you.",
  valuesTitle: "What we believe in",
  values: [
    { title: "Respect tradition", text: "We believe traditional snacks deserve more than nostalgia. Their familiar crunch, distinctive flavours and cultural roots are worth preserving. Authentic taste is where we begin; thoughtful reinvention is where we take it." },
    { title: "Better ingredients", text: "Better snacking starts with better choices. We use rice bran oil instead of palm oil, and believe in being transparent about what goes into every pack. Every ingredient matters, and every ingredient deserves to be disclosed." },
    { title: "Tradition meets modern thinking", text: "We’re bringing familiar Indian snacks into today’s world through contemporary flavours, distinctive products and modern packaging. The goal isn’t to change what makes these snacks special, but to make them exciting for a new generation." },
    { title: "Always exploring", text: "Banana chips are our first step, not our final destination. We’re constantly exploring new products, regional flavours and ideas that celebrate India’s snacking diversity. There’s a lot more to come from TBC." },
    { title: "Growing together", text: "We’re proud to build this brand from Uttar Pradesh. We want our growth to create opportunities across the value chain — from farmers and food producers to packers, suppliers and transporters. Because building a better brand should also mean creating value around us." },
  ],
  closing: "We’re not here to reinvent tradition for the sake of it. We’re here to give it the attention, care and excitement it deserves.",
};

/** How the picture of a promise is shown. */
export const LOOKS = { banana: "Photo", back: "Photo under a magnifying glass", kadhai: "The first three packs in a kadhai", pack: "The first pack" } as const;
export type Look = keyof typeof LOOKS;
const BELIEFS: { title: string; text: string; image: Look; src: string }[] = [
  { title: "No palm oil", text: "Every chip is fried in 100% rice bran oil. Its neutral taste lets the banana speak for itself.\nWe chose rice bran oil for its naturally rich composition of unsaturated fatty acids, including MUFA and PUFA. It also contains naturally occurring vitamin E compounds and gamma-oryzanol. Its mild flavour allows our Amdavadi spices to shine without overpowering the banana. It’s a thoughtful choice of oil, because better snacking starts with better choices.\nNo palm oil. No unnecessary fuss. Just great crunch and bold flavour.", image: "banana", src: "/img/fruit/banana-large.webp" },
  { title: "Clean label", text: "Whether it’s our Amdavadi Style, Rajwadi Tadka or Punjabi Peri Pauna, we believe you deserve to know what goes into your snacks.\nSome flavours may contain permitted preservatives or additional ingredients, and we’re upfront about that. No hiding behind fancy claims, no confusing ingredient lists and no promises that our products cannot keep.\nWe’re a growing brand, and we’re learning every day. We invite food influencers, nutritionists and label-reading enthusiasts to scrutinise our packaging, question our ingredients and point out anything we may have missed.\nIf something needs correcting, we’ll take responsibility and work on it.\nBecause trust isn’t built by claiming to be perfect. It’s built by being transparent, listening and getting better.", image: "back", src: "/img/pack-back.webp" },
  { title: "Tradition, with a modern twist.", text: "We’re bringing traditional Indian snacking into a new generation.\nAt TBC, we believe our traditional snacks deserve a premium makeover. We’re reimagining familiar favourites with exciting Gen Z-inspired flavours, thoughtfully selected ingredients and contemporary packaging.\nFrom the boldness of Rajwadi Tadka to the kick of Punjabi Peri Pauna and the roots of Amdavadi Style, we’re blending India’s rich snacking culture with today’s evolving tastes.", image: "kadhai", src: "/img/kadhai.webp" },
  { title: "Stays fresh", text: "Fresh chips, thoughtfully packed in convenient 60 g resealable pouches.\nWe want every pack to reach you with the crunch and freshness you expect. Where needed, we use permitted preservatives to help maintain product quality and shelf life, with every ingredient clearly disclosed on the label.\nOur easy-to-carry pouches are made to be your perfect snacking companion, whether you’re travelling, watching a match, enjoying a game night, taking a break at work or simply satisfying those evening cravings.\nUnpack. Crunch. Reseal. Repeat.", image: "pack", src: "/img/pack.webp" },
];

const STEPS = [
  { title: "Grown responsibly", text: "We partner with trusted growers who share our values of quality and environmental stewardship." },
  { title: "Cut long", text: "Cut lengthwise, in the Amdavadi farsaan tradition." },
  { title: "Fried in rice bran oil", text: "100% rice bran oil, never palm oil, until crisp and golden." },
  { title: "Seasoned and packed", text: "Rock salt for Amdavadi Style, a masala for the other two, then into a resealable pouch." },
];

const BUSINESS = [
  { title: "Modern retail", text: "Shelf-ready displays, shelf-talkers and tasting days, planned together for your launch." },
  { title: "Airlines", text: "Lightweight, shelf-stable 60 g pouches for in-flight service." },
  { title: "Hospitality", text: "For mini-bars, buffets, cafes and food courts, next to tea, coffee and cold drinks." },
  { title: "Corporate catering", text: "Snacks for employee cafeterias, meetings and corporate events." },
  { title: "Gifting", text: "Three-flavour combos for Diwali, Eid, Holi and corporate hampers." },
];

/** Where a button made in the admin panel can go. */
export const PLACES = {
  hero: "First screen", story: "Why TBC", products: "Under the products", label: "Ingredient list banner", roots: "Uttar Pradesh",
  reels: "Videos", business: "For business", questions: "Questions", footer: "Bottom of every page",
} as const;
export type Place = keyof typeof PLACES;
const BUTTONS: { text: string; link: string; place: Place; shown: boolean }[] = [];

const FAQS = [
  { question: "What is The Better Chips?", answer: "The Better Chips (TBC) is a snack brand from Uttar Pradesh, India. It makes long banana chips: raw bananas sliced lengthwise in the Amdavadi farsaan tradition and fried in 100% rice bran oil instead of palm oil. They come in three flavours, in 60 g resealable pouches." },
  { question: "How do I order?", answer: "Open Build your box, choose how many packs you want of each flavour, and press Order on WhatsApp. Your order opens as a ready-made message. Send it, and we reply with the price and the delivery charge." },
  { question: "Which oil do you use?", answer: "100% rice bran oil in all three flavours. Never palm oil." },
  { question: "Which flavours can I get?", answer: "Amdavadi Style is lightly salted and mild. Punjabi Peri Pauna is a bold peri-peri. Rajwadi Tadka is a tangy masala with black pepper, dry mango and turmeric." },
  { question: "Are there added preservatives?", answer: "Not in Amdavadi Style: it is only raw green bananas, rice bran oil and rock salt. Some flavours may contain permitted preservatives or additional ingredients. The full list for each flavour is on its product page." },
  { question: "Do the chips contain allergens?", answer: `Punjabi Peri Pauna contains soya. ${PACK_FACTS.allergens.replace("Made", "All our chips are made")}` },
  { question: "How long do they keep?", answer: `The shelf life is 6+ months. ${PACK_FACTS.storage} The pouch reseals after opening.` },
  { question: "Do you supply in bulk?", answer: "Yes, with pan-India delivery. Email us for the rate card, other pack sizes and gifting packs." },
];

/** Newest first. `name` is a clip in public/video; anything added in the admin panel has an Instagram link instead. */
const REELS: { name?: string; link: string; title: string; text: string }[] = [
  { name: "review", link: "", title: "A bonfire review", text: "By @rajeevdas_on_adv" },
  { name: "office", link: "", title: "Awkward for some", text: "Palm oil meets our pack" },
  { name: "mountains", link: "", title: "Up in the mountains", text: "The pack puffed up on the way" },
  { name: "diwali", link: "", title: "Something better for Diwali", text: "Skip the usual gift box" },
  { name: "marketing", link: "", title: "No place is safe", text: "From our founder’s marketing" },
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

/** Everything that can be edited in the admin panel. Each key is one saved section. */
export const SITE = {
  shop: {
    /** Per order, in rupees; 0 is free. Online payment opens once this and the prices are set. */
    delivery: null as number | null,
  },
  flavours: FLAVOURS,
  pack: PACK_FACTS,
  nutrition: {
    title: "Tested in a lab",
    of: "Plain long banana chips",
    text: "Results from an accredited third-party lab for our plain long banana chips.",
    report: "Report 820261016FP026, issued 22 October 2026.",
    rows: NUTRITION,
  },
  contact: CONTACT,
  hero: {
    title: "Snack the better way",
    text: "Real ingredients, no palm oil. Scroll to start chopping.",
    endTitle: "No palm oil.\nNo compromises.\nBetter choice.",
    endText: "Not the usual little rounds. Our bananas are sliced lengthwise to give you those signature long, satisfying chips, inspired by the farsaan tradition and fried in 100% rice bran oil. Providing you with fibre, magnesium and vitamins.",
  },
  products: {
    title: "Three flavours, one long cut",
    lead: "Three flavours, the same long cut, always fried in rice bran oil.",
  },
  story: { title: "Not your regular gol gol banana chips", text: STORY, link: "" },
  beliefs: BELIEFS,
  steps: STEPS,
  buttons: BUTTONS,
  /** Small headings and the buttons that are always there. */
  labels: {
    snap: "Snap a chip",
    flavour: "Choose your flavour",
    allProducts: "See all products",
    inside: "See what’s inside",
    reelsTitle: "Seen in the wild",
    reelsText: "Our chips, our people, our phone cameras. Tap a video for sound.",
    reelsMore: "See more on Instagram",
    footer: "Let’s build something great together.",
  },
  label: {
    title: "Bananas. Rice bran oil. Rock salt.",
    text: "That’s the whole ingredient list of Amdavadi Style, short enough to read at a glance.",
    image: "/img/chips.webp",
  },
  roots: ROOTS,
  reels: REELS,
  bulk: BULK,
  business: {
    title: "Snacking at scale",
    text: "Retail, hypermarkets, distribution, hospitality and gifting. We deliver across India, and order quantities stay flexible for a launch.",
    note: "FSSAI licence, GST details, batch documents, certificate of analysis and the lab nutrition report are available on request.",
    items: BUSINESS,
  },
  questions: { title: "Good to know before you crunch", items: FAQS },
  seo: {
    address: "",
    hidden: false,
    google: "",
    image: "/img/share.jpg",
    pages: [
      { path: "/", name: "Home", title: "The Better Chips: long banana chips, no palm oil", description: "Long-cut banana chips fried in 100% rice bran oil, in three Indian flavours. No palm oil. No compromises." },
      { path: "/products", name: "All products", title: "Products: The Better Chips", description: "Long-cut banana chips in three flavours: Amdavadi Style, Punjabi Peri Pauna and Rajwadi Tadka. Fried in 100% rice bran oil." },
    ],
  },
};
export type Site = typeof SITE;
export type Section = keyof Site;

const mail = (site: Site, subject: string) => `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`;
export const bulkLink = (site: Site) => mail(site, "Rate card for bulk and retail orders");
