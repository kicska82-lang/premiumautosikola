import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { buildGiftVoucherOrderConfirmationHtml, escapeVoucherEmailHtml, giftVoucherOrderEmailSubject } from "@/lib/gift-voucher-email";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) return new NextResponse("A rendelés nem található.", { status: 404 });

  const { supabase } = await requireAdmin();
  const { data: order, error } = await supabase.from("gift_voucher_orders")
    .select("id,order_number,amount_huf,purchaser_name,purchaser_email")
    .eq("id", parsedId.data)
    .maybeSingle();
  if (error || !order) return new NextResponse("A rendelés nem található.", { status: 404 });

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const emailHtml = buildGiftVoucherOrderConfirmationHtml({
    orderNumber: order.order_number,
    purchaserName: order.purchaser_name,
    amountHuf: order.amount_huf,
  }, baseUrl);
  const from = escapeVoucherEmailHtml(process.env.VOUCHER_FROM_EMAIL || "info@premiumautosiskola.hu");
  const to = escapeVoucherEmailHtml(order.purchaser_email);
  const subject = escapeVoucherEmailHtml(giftVoucherOrderEmailSubject(order.order_number));
  const document = `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>E-mail előnézete · ${subject}</title></head><body style="margin:0;padding:24px;background:#e8edf5;font-family:Verdana,Geneva,sans-serif;color:#14213a"><main style="max-width:900px;margin:0 auto"><section style="margin:0 auto 18px;padding:20px 24px;border:1px solid #d5deeb;border-radius:16px;background:#fff;box-shadow:0 10px 30px rgba(7,20,43,.08)"><p style="margin:0 0 14px;color:#98741b;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase">Rendelési visszaigazolás előnézete · csak megjelenítés, nem küld levél</p><dl style="display:grid;grid-template-columns:110px 1fr;gap:8px 14px;margin:0;font-size:14px;line-height:1.5"><dt style="font-weight:bold">Feladó</dt><dd style="margin:0">${from}</dd><dt style="font-weight:bold">Címzett</dt><dd style="margin:0">${to}</dd><dt style="font-weight:bold">Válaszcím</dt><dd style="margin:0">info@premiumautosiskola.hu</dd><dt style="font-weight:bold">Tárgy</dt><dd style="margin:0">${subject}</dd></dl></section><section style="padding:16px;border:1px solid #d5deeb;border-radius:18px;background:#fff;box-shadow:0 10px 30px rgba(7,20,43,.08)">${emailHtml}</section></main></body></html>`;

  return new NextResponse(document, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
