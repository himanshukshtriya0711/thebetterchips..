import "server-only";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { type Section, SITE, type Site } from "@/content";
import { clean, SECTIONS } from "@/admin/fields";
import { hasDb, query } from "./db";

/** The content from content.ts with everything saved in the admin panel on top. Cached until the next save. */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheTag("site");
  cacheLife("hours");
  if (!hasDb()) return SITE;
  const rows = await query<{ key: Section | "stock"; value: unknown }>("select key, value from content");
  const site: Record<string, unknown> = { ...SITE };
  let out: unknown = [];
  for (const { key, value } of rows) {
    // Checked again on the way out: the fields may have changed since it was saved
    if (key === "stock") out = value;
    else if (key in SECTIONS) site[key] = clean(SECTIONS[key].shape, value, SITE[key]).value;
  }
  const { flavours } = site as Site;
  site.flavours = flavours.map((f) => ({ ...f, soldOut: Array.isArray(out) && out.includes(f.slug) }));
  return site as Site;
}

export async function saveSection(key: Section | "stock", value: unknown) {
  await query(
    "insert into content (key, value) values ($1, $2::text::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()",
    [key, JSON.stringify(value)],
  );
}

/** Where the site lives, without a slash at the end. */
export function addressOf(site: Site) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return site.seo.address || (vercel ? `https://${vercel}` : "http://localhost:3000");
}

/** Title, description, canonical address and share card for one page, from the SEO tab. */
export async function seoFor(path: string): Promise<Metadata> {
  const site = await getSite();
  const flavour = site.flavours.find((f) => path === `/products/${f.slug}`);
  const { title, description } = site.seo.pages.find((p) => p.path === path) ?? (flavour ? {
    // Says what it is, unless the name already does
    title: flavour.seo.title || `${flavour.name}${/chips/i.test(flavour.name) ? "" : " banana chips"}: The Better Chips`,
    description: flavour.seo.description || `${flavour.kind}, fried in 100% rice bran oil. ${site.pack.pouch}.`,
  } : notFound());
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "The Better Chips", type: "website", locale: "en_IN", images: [{ url: site.seo.image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}
