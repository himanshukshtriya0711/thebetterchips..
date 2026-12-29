import { LOOKS, PLACES, type Section, THEMES } from "@/content";

/** What can be edited, and how. The admin forms are drawn from this and the server checks every save against it. */
type Check = "email" | "phone" | "url" | "google" | "instagram" | "link";
export type Shape =
  | { kind: "text" | "area"; max: number; optional?: boolean; check?: Check }
  | { kind: "price"; min: number }
  /** Decimals. While typing it is text; saved it is a number, or null when empty. */
  | { kind: "number"; optional?: boolean }
  | { kind: "select"; options: Record<string, string> }
  /** `on`: how a new row starts. */
  | { kind: "switch"; on?: boolean }
  | { kind: "lines"; max: number; check?: Check }
  | { kind: "image"; use: "pack" | "cutout" | "wide" | "share"; optional?: boolean }
  | { kind: "group"; fields: Field[]; preview?: boolean }
  /**
   * `fixed` lists keep their length, because the page is designed around it. `name` is the key shown as heading.
   * `keep`: keys that travel along but aren't edited. `needs`: at least one of these must be filled.
   * `empty`: the list may have nothing in it.
   * `newest`: new ones go on top, and past `max` the oldest drop off.
   */
  | { kind: "rows"; item: Extract<Shape, { kind: "group" }>; name: string; fixed?: boolean; empty?: boolean; one?: string; max?: number; newest?: boolean; keep?: string[]; needs?: [string, string] };
export type Field = { key: string; label: string; help?: string; shape: Shape };

const text = (key: string, label: string, max = 80, more: { optional?: boolean; check?: Check; help?: string } = {}): Field =>
  ({ key, label, help: more.help, shape: { kind: "text", max, optional: more.optional, check: more.check } });
const area = (key: string, label: string, max = 400, more: { optional?: boolean; help?: string } = {}): Field =>
  ({ key, label, help: more.help, shape: { kind: "area", max, optional: more.optional } });
const lines = (key: string, label: string, help = "One per line", check?: Check): Field => ({ key, label, help, shape: { kind: "lines", max: 80, check } });
const group = (...fields: Field[]) => ({ kind: "group" as const, fields });
const pair = group(text("title", "Title"), area("text", "Text"));

export const SECTIONS: Record<Section, { tab: "products" | "content" | "seo"; title: string; help?: string; shape: Shape }> = {
  shop: {
    tab: "products",
    title: "Delivery",
    help: "Online payment opens once the delivery charge and every price are filled in.",
    shape: group({ key: "delivery", label: "Delivery charge per order", help: "Use 0 for free delivery", shape: { kind: "price", min: 0 } }),
  },
  flavours: {
    tab: "products",
    title: "Flavours",
    help: "The first one stands in front on the home page, and the first five show there. Removing a flavour takes its page off the site.",
    shape: {
      kind: "rows", name: "name", one: "flavour", max: 12, keep: ["slug"],
      item: group(
        { key: "price", label: "Price per pack", help: "Leave empty to show “Price on request”", shape: { kind: "price", min: 1 } },
        { key: "image", label: "Pack photo", help: "Front of the pack, cut out, with a transparent background", shape: { kind: "image", use: "pack" } },
        { key: "placeholder", label: "Early pack design", help: "Adds a note under the photo that the final pack may look different", shape: { kind: "switch" } },
        { key: "theme", label: "Colour", shape: { kind: "select", options: THEMES } },
        text("name", "Name", 40),
        text("kind", "Kind", 80),
        text("line", "Short line on the card", 40),
        area("text", "Description", 500),
        lines("points", "Points on the card", "One per line. Our lab report doesn’t support “rich in fibre”, “trans fat free”, “sugar free” or “cholesterol free”."),
        text("profile", "Taste", 40),
        lines("main", "What’s inside", "The main ingredients, one per line"),
        area("ingredients", "Ingredients, as on the label", 900),
        text("contains", "Allergen statement", 120, { optional: true, help: "For example: Contains soya." }),
        { key: "tested", label: "Lab tested", help: "Turn this on only if the lab results below are for this flavour", shape: { kind: "switch" } },
        { key: "seo", label: "On Google", help: "Leave these empty to use the name and kind", shape: { ...group(text("title", "Title", 120, { optional: true }), area("description", "Description", 320, { optional: true })), preview: true } },
      ),
    },
  },
  pack: {
    tab: "products",
    title: "Pack",
    help: "The same for every flavour.",
    shape: group(
      { key: "grams", label: "Weight in grams", help: "Used to work out the nutrition per pack", shape: { kind: "number" } },
      text("pouch", "Pack line", 60), text("life", "Shelf life", 40), area("storage", "Storage", 200), area("allergens", "Allergen advice", 400),
    ),
  },
  nutrition: {
    tab: "products",
    title: "Nutrition table",
    help: "Copy these from the lab report only. The pack column is worked out from the weight above.",
    shape: group(
      text("title", "Headline", 50), text("of", "What was tested", 60), area("text", "About the test", 300), text("report", "Report number and date", 120),
      {
        key: "rows", label: "Rows",
        shape: {
          kind: "rows", name: "name", one: "row",
          item: group(
            text("name", "Name", 40), { key: "amount", label: "Amount in 100 g", help: "Leave empty when the report only gives a limit", shape: { kind: "number", optional: true } },
            text("unit", "Unit", 10), text("limit", "Limit", 40, { optional: true, help: "Shown when there is no amount. For example: Below 1.0 mg" }),
            { key: "part", label: "Part of the row above", shape: { kind: "switch" } },
          ),
        },
      },
    ),
  },
  contact: {
    tab: "content",
    title: "Contact",
    shape: group(
      text("email", "Email", 120, { check: "email", help: "Orders and rate card requests by email go here" }),
      text("whatsapp", "WhatsApp number for orders", 20, { optional: true, check: "phone", help: "The cart sends every order here. Leave it empty to take payments on the website instead." }),
      lines("phones", "Phone numbers", "One per line", "phone"),
      text("instagram", "Instagram link", 200, { check: "url" }),
    ),
  },
  hero: {
    tab: "content",
    title: "First screen",
    shape: group(
      text("title", "Headline", 32),
      text("text", "Line below it", 90),
      area("endTitle", "Headline after the chopping", 60, { help: "Two or three short lines fit best" }),
      area("endText", "Text after the chopping", 260),
    ),
  },
  products: { tab: "content", title: "Products", shape: group(text("title", "Headline on the home page", 50), text("lead", "Intro on the products page", 160)) },
  story: { tab: "content", title: "Why TBC", shape: group(text("title", "Headline", 60), area("text", "Story", 320), text("link", "Instagram video", 200, { optional: true, check: "instagram", help: "Paste the link of a reel to replace the video here. Empty shows the first one again." })) },
  beliefs: { tab: "content", title: "Promises", help: "Full screens that are sliced open one after the other. Three to five read best.", shape: { kind: "rows", name: "title", one: "promise", max: 6, item: group(text("title", "Title", 40), area("text", "Text", 1000, { help: "Start a new line for a smaller paragraph. A short last line is shown in bold." }), { key: "image", label: "Picture", help: "The packs come from your flavours. The other two use the photo below.", shape: { kind: "select", options: LOOKS } }, { key: "src", label: "Photo", help: "Cut out, with a transparent background. For the magnifying glass, use a tall, sharp photo of the back of a pack.", shape: { kind: "image", use: "cutout", optional: true } }) } },
  steps: { tab: "content", title: "From farm to pack", help: "Always four steps, because the 3D scene has four: growing, cutting, frying and packing.", shape: { kind: "rows", fixed: true, name: "title", item: group(text("title", "Title", 32), area("text", "Text", 140)) } },
  label: { tab: "content", title: "Ingredient list banner", shape: group(text("title", "Headline", 60), area("text", "Text", 160), { key: "image", label: "Photo", help: "Wide, with the chips on the right", shape: { kind: "image", use: "wide" } }) },
  roots: {
    tab: "content",
    title: "Uttar Pradesh",
    shape: group(
      text("title", "Headline", 50), text("tagline", "Second line", 60),
      area("text", "Story", 1500, { help: "Start a new line for a new paragraph. A paragraph under 60 letters is shown large. Put ** before and after words to make them bold." }),
      area("mission", "Mission", 260), area("growth", "After the mission", 400), text("valuesTitle", "Values headline", 40),
      { key: "values", label: "Values", shape: { kind: "rows", name: "title", one: "value", max: 10, item: pair } },
      area("closing", "Closing line", 200),
    ),
  },
  reels: {
    tab: "content",
    title: "Videos",
    help: "New videos go first. The site shows eight; when you add another, the oldest one drops off.",
    shape: {
      kind: "rows", name: "title", one: "video", max: 8, newest: true, keep: ["name"], needs: ["link", "name"],
      item: group(
        text("link", "Instagram link", 200, { optional: true, check: "instagram", help: "In Instagram: Share, then Copy link. The account must be public." }),
        text("title", "Title", 40, { optional: true }), text("text", "Caption", 70, { optional: true }),
      ),
    },
  },
  buttons: {
    tab: "content",
    title: "Your own buttons",
    help: "Make a button, choose where it goes and what it opens. Buttons in the same place stand next to each other.",
    shape: {
      kind: "rows", name: "text", one: "button", max: 20, empty: true,
      item: group(
        text("text", "Words on the button", 40),
        text("link", "Opens", 300, { check: "link", help: "A full link (https://…), a page of this site (/products, /cart), a part of the home page (#reels, #questions), an email address or a phone number" }),
        { key: "place", label: "Where", shape: { kind: "select", options: PLACES } },
        { key: "shown", label: "Show it on the site", shape: { kind: "switch", on: true } },
      ),
    },
  },
  labels: {
    tab: "content",
    title: "Fixed buttons and small headings",
    shape: group(
      text("snap", "Button that breaks a chip", 24), text("flavour", "Button after the chopping", 30), text("allProducts", "Link next to the products headline", 30), text("inside", "Button on the ingredient list banner", 30),
      text("reelsTitle", "Videos headline", 40), text("reelsText", "Line above the videos", 120), text("reelsMore", "Link after the videos", 40), text("footer", "Line at the bottom of every page", 60),
    ),
  },
  bulk: {
    tab: "content",
    title: "Bulk card",
    shape: group(text("name", "Name", 40), text("kind", "Kind"), text("line", "Short line", 40), lines("points", "Points"), text("action", "Button", 30, { help: "Also used in For business" })),
  },
  business: {
    tab: "content",
    title: "For business",
    shape: group(
      text("title", "Headline", 50), area("text", "Text"), area("note", "Documents note", 300, { optional: true }),
      { key: "items", label: "Who we supply", shape: { kind: "rows", name: "title", one: "customer type", item: pair } },
    ),
  },
  questions: {
    tab: "content",
    title: "Questions",
    shape: group(
      text("title", "Headline", 50),
      { key: "items", label: "Questions", shape: { kind: "rows", name: "question", one: "question", item: group(text("question", "Question", 120), area("answer", "Answer", 600)) } },
    ),
  },
  seo: {
    tab: "seo",
    title: "Search and sharing",
    shape: group(
      text("address", "Website address", 100, { optional: true, check: "url", help: "For example https://www.example.com. Google and WhatsApp previews need it." }),
      { key: "hidden", label: "Hide from Google", help: "Turn this on while the site isn’t ready", shape: { kind: "switch" } },
      text("google", "Google verification code", 200, { optional: true, check: "google", help: "From Search Console, “HTML tag”. You can paste the whole tag." }),
      { key: "image", label: "Share picture", help: "Shown when a link is shared on WhatsApp, Instagram and others", shape: { kind: "image", use: "share" } },
      {
        key: "pages", label: "Pages", help: "Each flavour has its own title and description under Products.",
        shape: {
          kind: "rows", fixed: true, name: "name",
          item: { ...group(text("title", "Title", 120, { help: "Google shows about 60 characters" }), area("description", "Description", 320, { help: "Google shows about 155 characters" })), preview: true },
        },
      },
    ),
  },
};

const PRICE_MAX = 100000, LINES_MAX = 12, ROWS_MAX = 30;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function checked(value: string, check?: Check): [string, string?] {
  if (!value || !check) return [value];
  if (check === "email") return [value, /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]{2,}$/.test(value) ? undefined : "Enter a valid email address"];
  if (check === "phone") return [value, /^\+?[\d ]{8,18}$/.test(value) ? undefined : "Use only digits, spaces and + in phone numbers"];
  if (check === "google") {
    const code = /content=["']([^"']+)["']/.exec(value)?.[1] ?? value;
    return [code, /^[\w-]{10,100}$/.test(code) ? undefined : "This doesn’t look like a verification code"];
  }
  if (check === "instagram") {
    // Profile name and tracking codes are dropped, so the same video always has the same address
    const post = /^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,40})(?:[/?#]|$)/.exec(value);
    return post ? [`https://www.instagram.com/${post[1] === "p" ? "p" : "reel"}/${post[2]}/`] : [value, "Paste the link of one Instagram video, such as https://www.instagram.com/reel/…"];
  }
  if (check === "link") {
    if (/^[^\s@/:?&]+@[^\s@/?&]+\.[^\s@/?&]{2,}$/.test(value)) return [`mailto:${value}`];
    if (/^\+?[\d ]{8,18}$/.test(value)) return [`tel:${value.replace(/ /g, "")}`];
    const full = /^www\./.test(value) ? `https://${value}` : value;
    // Only these beginnings: "javascript:" and the like must never become a button
    return [full, /^(\/(?!\/)[^\s"<>\\]*|#[\w-]+|https:\/\/[^\s/"<>]+\.[^\s"<>]+|mailto:[^\s"<>]+@[^\s"<>]+|tel:\+?\d{8,15})$/.test(full) ? undefined : "Enter a link such as https://…, /products or #reels, an email address or a phone number"];
  }
  const link = value.replace(/\/+$/, "");
  return [link, /^https:\/\/[^\s/"<>]+\.[^\s"<>]+$/.test(link) ? undefined : "Enter a full link that starts with https://"];
}

/** Keeps only known fields, tidied. `base` fills what isn't editable. Errors are keyed by path, such as "items.2.title". */
export function clean(shape: Shape, raw: unknown, base: unknown, path = "", errors: Record<string, string> = {}): { value: unknown; errors: Record<string, string> } {
  const done = (value: unknown, error?: string) => {
    if (error) errors[path] = error;
    return { value, errors };
  };
  const at = (key: string | number) => (path ? `${path}.${key}` : `${key}`);
  switch (shape.kind) {
    case "text":
    case "area": {
      if (typeof raw !== "string") return done(typeof base === "string" ? base : "", raw === undefined ? undefined : "Enter some text");
      const typed = shape.kind === "text" ? raw.trim().replace(/\s+/g, " ") : raw.replace(/\r/g, "").trim();
      const [value, wrong] = checked(typed, shape.check);
      if (!value && !shape.optional) return done(value, "This can’t be empty");
      return done(value, value.length > shape.max ? `Keep it under ${shape.max} characters` : wrong);
    }
    case "price": {
      if (raw === null || raw === undefined) return done(null);
      const good = typeof raw === "number" && Number.isInteger(raw) && raw >= shape.min && raw <= PRICE_MAX;
      return good ? done(raw) : done(null, "Enter a whole number of rupees");
    }
    case "number": {
      const typed = raw === null || raw === undefined ? "" : `${raw}`.trim();
      if (!typed) return done(null, shape.optional ? undefined : "Enter a number");
      return /^\d{1,6}(\.\d{1,3})?$/.test(typed) ? done(Number(typed)) : done(raw, "Enter a number, such as 12.5");
    }
    case "select":
      return done(typeof raw === "string" && Object.hasOwn(shape.options, raw) ? raw : Object.keys(shape.options)[0]);
    case "switch":
      return done(typeof raw === "boolean" ? raw : base === true);
    case "lines": {
      if (!Array.isArray(raw)) return done(Array.isArray(base) ? base : []);
      const value = raw.filter((l) => typeof l === "string").map((l) => l.trim()).filter(Boolean);
      if (!value.length) return done(value, "Add at least one line");
      if (value.length > LINES_MAX) return done(value, `Use at most ${LINES_MAX} lines`);
      if (value.some((l) => l.length > shape.max)) return done(value, `Keep each line under ${shape.max} characters`);
      return done(value, value.map((l) => checked(l, shape.check)[1]).find(Boolean));
    }
    case "image":
      if (!raw && shape.optional) return done("");
      return typeof raw === "string" && /^\/(img|media)\/[\w-]+(\/[\w-]+)*(\.\w+)?$/.test(raw) ? done(raw) : done(base, raw === undefined ? undefined : raw ? "Choose the picture again" : "Choose a picture");
    case "group": {
      const from = isRecord(raw) ? raw : {}, kept = isRecord(base) ? base : {};
      return done({ ...kept, ...Object.fromEntries(shape.fields.map((f) => [f.key, clean(f.shape, from[f.key], kept[f.key], at(f.key), errors).value])) });
    }
    case "rows": {
      const kept = Array.isArray(base) ? base : [], from = Array.isArray(raw) ? raw : kept;
      if (shape.fixed) return done(kept.map((b, i) => clean(shape.item, from[i], b, at(i), errors).value));
      const max = shape.max ?? ROWS_MAX;
      if (!from.length) return done(from, shape.empty ? undefined : "Add at least one");
      if (from.length > max && !shape.newest) return done(from.slice(0, max), `Use at most ${max}`);
      return done(from.slice(0, max).map((r, i) => {
        const row = isRecord(r) ? r : {};
        const along = Object.fromEntries((shape.keep ?? []).filter((k) => typeof row[k] === "string" && /^[\w-]{1,60}$/.test(row[k])).map((k) => [k, row[k]]));
        const value = { ...along, ...(clean(shape.item, row, undefined, at(i), errors).value as Record<string, unknown>) };
        if (shape.needs && !shape.needs.some((k) => value[k])) errors[`${at(i)}.${shape.needs[0]}`] = "This can’t be empty";
        return value;
      }));
    }
  }
}

/** What a new row starts with. */
export const blank = (shape: Shape): unknown =>
  shape.kind === "group" ? Object.fromEntries(shape.fields.map((f) => [f.key, blank(f.shape)]))
    : shape.kind === "rows" || shape.kind === "lines" ? []
      : shape.kind === "switch" ? shape.on === true
        : shape.kind === "price" || shape.kind === "number" ? null
          : shape.kind === "select" ? Object.keys(shape.options)[0]
          : "";
