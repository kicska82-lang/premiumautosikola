import "@fontsource/manrope/latin.css";
import "./globals.css";
import PrivacyNotice from "./components/PrivacyNotice";
import WebsiteAnalytics from "./components/WebsiteAnalytics";
import { siteUrl, homeTitle, homeDescription } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase:new URL(siteUrl),
  title:{default:homeTitle,template:"%s | Prémium Autósiskola"},
  description:homeDescription,
  openGraph:{siteName:"Prémium Autósiskola",locale:"hu_HU",type:"website",description:homeDescription},
  robots:process.env.VERCEL_ENV && process.env.VERCEL_ENV!=="production"?{index:false,follow:false}:undefined,
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="hu"><body className="min-h-screen font-sans bg-white text-slate-900 antialiased">{children}<PrivacyNotice/><WebsiteAnalytics/></body></html>;
}
