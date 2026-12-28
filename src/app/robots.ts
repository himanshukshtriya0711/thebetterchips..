import type { MetadataRoute } from "next";
import { addressOf, getSite } from "@/server/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${addressOf(await getSite())}/sitemap.xml` };
}
