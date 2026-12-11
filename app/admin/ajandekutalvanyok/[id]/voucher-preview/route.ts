import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { budapestToday, giftVoucherValidUntil, isValidGiftVoucherDate } from "@/lib/gift-vouchers";
import { generateGiftVoucherPdf, sanitizePdfFilename } from "@/lib/gift-voucher-pdf";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = z.string().uuid().safeParse(id);
  if (!orderId.success) return new NextResponse("A rendelés nem található.", { status: 404 });

  const { supabase } = await requireAdmin();
  const { data: order, error } = await supabase.from("gift_voucher_orders")
    .select("id,voucher_code,amount_huf,purchaser_name,billing_name,recipient_name,gift_message,payment_status,voucher_status,invoice_issued_at,invoice_file_path")
    .eq("id", orderId.data)
    .maybeSingle();
  if (error || !order) return new NextResponse("A rendelés nem található.", { status: 404 });

  const invoiceIssuedAt = new URL(request.url).searchParams.get("invoiceIssuedAt") ?? "";
  if (!isValidGiftVoucherDate(invoiceIssuedAt) || invoiceIssuedAt > budapestToday()) {
    return new NextResponse("Adj meg érvényes, mai vagy korábbi számlakiállítási dátumot az előnézethez.", { status: 400 });
  }
  if (giftVoucherValidUntil(invoiceIssuedAt) < budapestToday()) {
    return new NextResponse("A megadott dátummal az utalvány már lejárt lenne. Ellenőrizd a számla dátumát.", { status: 400 });
  }
  if (order.payment_status !== "paid" || order.voucher_status !== "inactive" || order.invoice_issued_at || !order.invoice_file_path) {
    return new NextResponse("Az előnézet csak befizetett, számlával feltöltött és még nem aktivált rendeléshez érhető el.", { status: 409 });
  }

  try {
    const pdf = await generateGiftVoucherPdf({
      recipientName: order.recipient_name || order.billing_name || order.purchaser_name,
      amountHuf: order.amount_huf,
      voucherCode: order.voucher_code,
      giftMessage: order.gift_message,
    }, new URL(request.url).origin);
    const filename = sanitizePdfFilename(`Premium-Autosiskola-ajandekutalvany-${order.voucher_code}`) + ".pdf";
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Gift voucher PDF preview generation failed", error);
    return new NextResponse("Az utalvány előnézetét most nem sikerült elkészíteni. Próbáld újra később.", { status: 500 });
  }
}
