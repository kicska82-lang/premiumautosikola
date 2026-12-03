"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { budapestToday, formatGiftVoucherDate, giftVoucherValidUntil, isValidGiftVoucherDate } from "@/lib/gift-vouchers";

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
type VoucherOrder = {
  id: string;
  order_number: string;
  voucher_code: string;
  amount_huf: number;
  purchaser_name: string;
  purchaser_email: string;
  billing_name: string;
  recipient_name: string | null;
  gift_message: string | null;
  invoice_issued_at: string;
  valid_until: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

async function sendVoucherEmail(order: VoucherOrder) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.VOUCHER_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false, message: "Az utalvány aktiválva. Az automatikus e-mailhez még nincs beállítva a küldőcím/API-kulcs." };

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.premiumautosiskola.hu";
  const voucherUrl = new URL(`/ajandekutalvany/kartya/${encodeURIComponent(order.voucher_code)}`, baseUrl).toString();
  const recipientName = order.recipient_name || order.billing_name || order.purchaser_name;
  const recipient = `, ${escapeHtml(recipientName)}`;
  const invoiceIssuedAt = formatGiftVoucherDate(order.invoice_issued_at);
  const validUntil = formatGiftVoucherDate(order.valid_until);
  const message = order.gift_message ? `<p style="margin:20px 0;padding:16px;border-left:3px solid #eab534;background:#f8f5eb;color:#17233a">${escapeHtml(order.gift_message)}</p>` : "";
  const amount = new Intl.NumberFormat("hu-HU").format(order.amount_huf);
  const logoUrl = new URL("/images/logoo.png", baseUrl).toString();
  const cityImageUrl = new URL("/images/nyiregyhaza-premium-hero.webp", baseUrl).toString();
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#17233a"><div style="overflow:hidden;background:#111c34;border-radius:20px;color:white"><img src="${logoUrl}" width="170" alt="Prémium Autósiskola" style="display:block;max-width:calc(100% - 48px);height:auto;margin:28px 24px 20px"><a href="${voucherUrl}" style="display:block;color:white;text-decoration:none"><img src="${cityImageUrl}" width="640" alt="Esti Nyíregyháza, az ajándékkártya háttere" style="display:block;width:100%;height:auto;border:0"><div style="padding:24px 28px 30px;background:#111c34;color:white"><p style="color:#f3c64f;letter-spacing:3px;font-size:12px;font-weight:bold;margin:0 0 10px">PRÉMIUM AUTÓSISKOLA · NYÍREGYHÁZA</p><h1 style="font-size:28px;line-height:1.2;margin:0 0 16px">Egy új útra szóló ajándék${recipient}</h1><p style="font-size:26px;color:#f3c64f;font-weight:bold;margin:0 0 14px">${amount} Ft</p><p style="font-size:14px;color:#d5dbea;line-height:1.7;margin:0">Kizárólag <strong style="color:white">${escapeHtml(recipientName)}</strong> használhatja fel; nem átruházható.<br>Elméleti és gyakorlati képzés díjára, egy összegben váltható be.<br>A számla kiállítása: <strong style="color:white">${invoiceIssuedAt}</strong> · Lejárat: <strong style="color:white">${validUntil}</strong></p><p style="margin:20px 0 0;padding:13px;border:1px solid #46536b;border-radius:10px;color:#d5dbea">Egyedi utalványkód<br><strong style="font-family:monospace;font-size:17px;color:#f3c64f;letter-spacing:1px">${escapeHtml(order.voucher_code)}</strong></p></div></a></div>${message}<p style="line-height:1.6">A személyre szabott kártyán a piros masni és a nyomtatáshoz szükséges részletek is láthatók.</p><p><a href="${voucherUrl}" style="display:inline-block;background:#eab534;color:#111c34;padding:14px 22px;border-radius:10px;font-weight:bold;text-decoration:none">Ajándékkártya megnyitása és nyomtatása</a></p><p style="font-size:12px;color:#667085">Rendelési azonosító: ${escapeHtml(order.order_number)}</p></div>`;
  const text = `A befizetés és a számla kiállítása rögzítve, az ajándékutalvány aktiválódott.\n\nÉrték: ${amount} Ft\nKizárólag ${recipientName} használhatja fel; az utalvány nem átruházható.\nEgyedi utalványkód: ${order.voucher_code}\nSzámla kiállításának napja: ${invoiceIssuedAt}\nÉrvényesség vége: ${validUntil}\nElméleti és gyakorlati képzés díjára, egy összegben váltható be.\n\nNyomtatható kártya: ${voucherUrl}\nRendelési azonosító: ${order.order_number}`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [order.purchaser_email], reply_to: "info@premiumautosiskola.hu", subject: "Elkészült a Prémium Autósiskola ajándékutalványod", html, text }),
  });
  if (!response.ok) return { sent: false, message: "Az utalvány aktív, de az e-mail küldése nem sikerült. Ellenőrizd a levelezési beállításokat, majd próbáld újra." };
  return { sent: true, message: "A befizetést rögzítettem, az ajándékutalvány e-mailben elküldve." };
}

export async function markVoucherPaymentReceived(id: string) {
  if (!isUuid(id)) return { ok: false, message: "Érvénytelen rendelésazonosító." };
  const orderId = id;
  const { supabase } = await requireAdmin();
  const { data: row, error: loadError } = await supabase.from("gift_voucher_orders")
    .select("id,payment_status")
    .eq("id", orderId).maybeSingle();
  if (loadError || !row) return { ok: false, message: "A rendelés nem található. Lehet, hogy az adatbázis-migráció még nincs alkalmazva." };
  if (row.payment_status === "cancelled") return { ok: false, message: "A törölt rendelés nem aktiválható." };
  if (row.payment_status === "paid") return { ok: false, message: "A befizetés már rögzítve van. Állítsd ki a számlát, majd add meg a kiállítás napját az aktiváláshoz." };
  const { error } = await supabase.from("gift_voucher_orders").update({
    payment_status: "paid", paid_at: new Date().toISOString(),
  }).eq("id", orderId).eq("payment_status", "pending");
  if (error) return { ok: false, message: "A befizetést nem sikerült rögzíteni." };
  revalidatePath("/admin/ajandekutalvanyok");
  return { ok: true, message: "Befizetés rögzítve. A számla kiállítása után add meg annak dátumát az utalvány aktiválásához." };
}

export async function issueVoucherInvoiceAndActivate(id: string, invoiceIssuedAt: string) {
  if (!isUuid(id)) return { ok: false, message: "Érvénytelen rendelésazonosító." };
  if (!isValidGiftVoucherDate(invoiceIssuedAt) || invoiceIssuedAt > budapestToday()) {
    return { ok: false, message: "Adj meg érvényes, mai vagy korábbi számlakiállítási dátumot." };
  }
  const orderId = id;
  const { supabase } = await requireAdmin();
  const { data: row, error: loadError } = await supabase.from("gift_voucher_orders")
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,billing_name,recipient_name,gift_message,payment_status")
    .eq("id", orderId).maybeSingle();
  if (loadError || !row) return { ok: false, message: "A rendelés nem található." };
  if (row.payment_status !== "paid") return { ok: false, message: "A számlát és az utalványt csak a befizetés rögzítése után aktiváld." };
  const validUntil = giftVoucherValidUntil(invoiceIssuedAt);
  if (validUntil < budapestToday()) return { ok: false, message: "A megadott számladátum alapján az utalvány már lejárt. Ellenőrizd a kiállítás dátumát." };
  const { error } = await supabase.from("gift_voucher_orders").update({
    invoice_issued_at: invoiceIssuedAt, voucher_status: "active", valid_until: validUntil,
  }).eq("id", orderId).eq("payment_status", "paid");
  if (error) return { ok: false, message: "A számla dátumát nem sikerült menteni. Ellenőrizd, hogy az új adatbázis-mező telepítve van-e." };
  const delivery = await sendVoucherEmail({ ...row, invoice_issued_at: invoiceIssuedAt, valid_until: validUntil } as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    email_status: delivery.sent ? "sent" : process.env.RESEND_API_KEY && process.env.VOUCHER_FROM_EMAIL ? "failed" : "not_sent",
    voucher_emailed_at: delivery.sent ? new Date().toISOString() : null,
  }).eq("id", orderId);
  revalidatePath("/admin/ajandekutalvanyok");
  revalidatePath(`/ajandekutalvany/kartya/${row.voucher_code}`);
  return { ok: true, message: delivery.message };
}

export async function resendVoucherEmail(id: string) {
  if (!isUuid(id)) return { ok: false, message: "Érvénytelen rendelésazonosító." };
  const orderId = id;
  const { supabase } = await requireAdmin();
  const { data: row, error } = await supabase.from("gift_voucher_orders")
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,billing_name,recipient_name,gift_message,payment_status,invoice_issued_at,valid_until")
    .eq("id", orderId).eq("payment_status", "paid").eq("voucher_status", "active").maybeSingle();
  if (error || !row || !row.invoice_issued_at) return { ok: false, message: "Ehhez a rendeléshez nincs rögzítve számlakiállítási dátum." };
  const validUntil = row.valid_until ?? giftVoucherValidUntil(row.invoice_issued_at);
  if (validUntil < budapestToday()) return { ok: false, message: "Ez az utalvány már lejárt; újraküldés előtt ellenőrizd a státuszát." };
  const delivery = await sendVoucherEmail({ ...row, invoice_issued_at: row.invoice_issued_at, valid_until: validUntil } as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    valid_until: validUntil,
    email_status: delivery.sent ? "sent" : process.env.RESEND_API_KEY && process.env.VOUCHER_FROM_EMAIL ? "failed" : "not_sent",
    voucher_emailed_at: delivery.sent ? new Date().toISOString() : null,
  }).eq("id", orderId);
  revalidatePath("/admin/ajandekutalvanyok");
  return { ok: delivery.sent, message: delivery.message };
}
