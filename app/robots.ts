import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
 if(process.env.VERCEL_ENV && process.env.VERCEL_ENV!=="production") return {rules:{userAgent:"*",disallow:"/"}};
 return {rules:{userAgent:"*",allow:"/",disallow:["/admin/","/api/","/mobilapp-prototipus","/ajandekutalvany/elallas"]}, sitemap:siteUrl+"/sitemap.xml"};
}
