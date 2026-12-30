import type { MetadataRoute } from "next";
import { CAMPAIGNS } from "@/lib/campaigns";
import { CATEGORIES } from "@/lib/constants";
import { getCatalog } from "@/lib/data";
import { siteUrl } from "@/lib/enquiries";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { packages } = await getCatalog();
  return ["", "/packages", "/plan", "/cabs", "/b2b-dmc", ...CATEGORIES.map((c) => `/tours/${c[0]}`), ...packages.map((p) => `/packages/${p.slug}`), ...CAMPAIGNS.map((c) => `/offers/${c.slug}`), "/terms", "/privacy"].map((p) => ({ url: siteUrl() + p }));
}
