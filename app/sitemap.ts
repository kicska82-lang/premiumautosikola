import type { MetadataRoute } from "next";
import { publicPages, siteUrl } from "@/lib/seo";
import { getPublicContent } from "@/lib/content";
import { courseSlug } from "@/lib/course-details";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
 const {courses}=await getPublicContent();
 const paths = [...new Set([...publicPages, ...courses.map(c=>"/kepzesek/"+courseSlug(c))])];
 return paths.map(path=>({url:siteUrl+path,changeFrequency:path==="/"?"weekly":"monthly",priority:path==="/"?1:path.startsWith("/kepzesek")||path==="/kreta-ejogsi"?0.9:0.6}));
}
