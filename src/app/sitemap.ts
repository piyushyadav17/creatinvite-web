import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/templates", "/pricing", "/privacy", "/terms", "/support", "/occasions/wedding", "/occasions/birthday", "/occasions/engagement", "/occasions/haldi", "/occasions/mehendi", "/occasions/housewarming", "/occasions/baby-shower", "/occasions/anniversary", "/occasions/festival"].map(path => ({url: "https://www.createinvite.in" + path}));
}
