import type { MetadataRoute } from "next";
import { addressOf, getSite } from "@/server/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  const paths = [...site.seo.pages.map((p) => p.path), ...site.flavours.map((f) => `/products/${f.slug}`)];
  return paths.map((path) => ({ url: `${addressOf(site)}${path === "/" ? "" : path}` }));
}
