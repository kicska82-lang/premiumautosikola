import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env:{NEXT_PUBLIC_VERCEL_ENV:process.env.VERCEL_ENV??"local"},
  async headers(){return ["/admin/:path*","/tanuloi-felulet","/mobilapp-prototipus","/ajandekutalvany/elallas"].map(source=>({source,headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}));},
  outputFileTracingIncludes: {
    "/admin/ajandekutalvanyok": ["./assets/gift-voucher-fonts/**/*"],
    "/admin/ajandekutalvanyok/[id]/voucher-preview": ["./assets/gift-voucher-fonts/**/*"],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
