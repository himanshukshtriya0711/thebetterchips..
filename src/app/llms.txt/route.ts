import { addressOf, getSite } from "@/server/site";

/** The facts about the brand in plain text, for ChatGPT, Gemini, Perplexity and other AI search. Made from the same content as the site. */
export async function GET() {
  const site = await getSite(), home = addressOf(site), { pack, nutrition, contact } = site;
  const flat = (t: string) => t.replace(/\s+/g, " ").replace(/\*\*/g, "").trim();
  const text = `# The Better Chips (TBC)

> ${flat(site.seo.pages[0].description)}

${flat(site.roots.text)}

## Products

${site.flavours.map((f) => `### [${f.name}](${home}/products/${f.slug})

${f.kind}. ${flat(f.text)}

- Taste: ${f.profile}
- Ingredients: ${flat(f.ingredients)}
- Allergens: ${`${f.contains} ${pack.allergens}`.trim()}
- Pack: ${pack.pouch}. Shelf life: ${pack.life}. ${pack.storage}
- Price: ${f.price === null ? "on request" : `₹${f.price} a pack`}${f.soldOut ? " (out of stock)" : ""}`).join("\n\n")}

## Lab results per 100 g: ${nutrition.of}

${nutrition.report}

${nutrition.rows.map((r) => `- ${r.name}: ${r.amount === null ? r.limit || "not tested" : `${r.amount} ${r.unit}`}`).join("\n")}

## Questions and answers

${site.questions.items.map((q) => `### ${q.question}\n\n${flat(q.answer)}`).join("\n\n")}

## For business

${flat(site.business.text)} ${flat(site.business.note)}

${site.business.items.map((b) => `- ${b.title}: ${flat(b.text)}`).join("\n")}

## Pages and contact

- [Home](${home})
- [All products](${home}/products)
- [Build your box and order](${home}/cart)
- Email: ${contact.email}
- Phone: ${contact.phones.join(", ")}${contact.whatsapp ? `\n- Orders on WhatsApp: ${contact.whatsapp}` : ""}
- Instagram: ${contact.instagram}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
