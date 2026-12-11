import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
