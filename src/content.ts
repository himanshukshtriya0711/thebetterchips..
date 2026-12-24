// Everything here comes from the client's site and pack. Check with them before adding claims.
export const CONTACT = {
  email: "contact@betterchips.shop",
  phones: ["+91 9140497097", "+91 8840743434"],
  instagram: "https://www.instagram.com/thebetterchips.shop",
};
export const SAMPLES = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Sample request")}`;
export const ORDER = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Order: Amdavadi Style banana chips")}`;

export const LINKS = [
  ["Why TBC", "#why-tbc"],
  ["Process", "#process"],
  ["Chips", "#chips"],
  ["Videos", "#reels"],
  ["For business", "#business"],
  ["Questions", "#questions"],
] as const;

export const BELIEFS = [
  { title: "No palm oil", text: "Never. Our chips are made with high-quality, responsibly sourced edible oils.", image: "bunch", w: 1000, h: 690 },
  { title: "Clean label", text: "No unnecessary additives, preservatives, or artificial flavors. Just real ingredients.", image: "spinach", w: 1200, h: 884 },
  { title: "Consistent quality", text: "Every batch meets our strict standards for taste, texture, and freshness.", image: "pile", w: 1300, h: 587 },
  { title: "Trusted by partners", text: "Serving airlines, corporate cafeterias, and premium retail outlets with reliable supply.", image: "pack", w: 836, h: 1280 },
];

export const STEPS = [
  { title: "Grown responsibly", text: "We partner with trusted growers who share our values of quality and environmental stewardship." },
  { title: "Cut long", text: "Every banana is carefully cut into the long chips we’re known for." },
  { title: "Fried without palm oil", text: "Fried in high-quality, non-palm edible oils until crisp and golden." },
  { title: "Seasoned and packed", text: "Lightly seasoned with pepper and salt, then packed under strict hygiene and quality control." },
];

export const BUSINESS = [
  ["Airlines", "Lightweight, shelf-stable snacks perfect for in-flight service."],
  ["Corporate catering", "Snack options for employee cafeterias, meetings, and corporate events."],
  ["Hospitality", "Elevate your mini-bar or buffet with a clean-label, crowd-pleasing snack."],
  ["Modern retail", "Retail-ready packaging designed for shelf presence in premium grocery stores."],
];

export const FAQS = [
  ["Do you use palm oil?", "Never. Our chips are fried in high-quality, non-palm edible oils."],
  ["Are there artificial preservatives or colors?", "No. We keep to a clean label: real ingredients, with no artificial preservatives or colors."],
  ["What does Amdavadi Style taste like?", "Pepper and salt on long-cut banana chips, lightly seasoned and crisp."],
  ["Do you supply in bulk?", "Yes. Our chips come in bulk and retail-ready packaging for airlines, offices, hotels and stores."],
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
  ["Guava", "Ivar Leidus", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Guava_pink_fruit.jpg"],
  ["Peanuts", "Ivar Leidus", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Peanuts_(Arachis_hypogaea)_-_in_shell,_shell_cracked_open,_shelled,_peeled.jpg"],
  ["Bananas", "Justus Blümer", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Bananas_(white_background).jpg"],
  ["Banana", "Justus Blümer", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Banana_(white_background).jpg"],
  ["Spinach", "Willis Lam", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Cal_Mart_spinach_bun_(33511606462).jpg"],
  ["Spinach leaves", "Aprildekim", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Ashley_Kim_3-2019_Providence_1.jpg"],
  ["Logs in the chulha", "Leon Bovenkerk", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:A_simple_campfire.jpg"],
  ["Flames, photo 1", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(14544).jpg"],
  ["Flames, photo 2", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(19774).jpg"],
  ["Flames, photo 3", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(22347).jpg"],
  ["Flames, photo 4", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(58060).jpg"],
  ["Flames, photo 5", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(69177).jpg"],
  ["Flames, photo 6", "Sergey A.", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:20260201_Fireplace_in_Moscow_Oblast_(91010).jpg"],
];
