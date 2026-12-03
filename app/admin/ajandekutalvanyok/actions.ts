"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
type VoucherOrder = {
  id: string;
  order_number: string;
  voucher_code: string;
  amount_huf: number;
  purchaser_name: string;
  purchaser_email: string;
  recipient_name: string | null;
  gift_message: string | null;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

async function sendVoucherEmail(order: VoucherOrder) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.VOUCHER_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false, message: "A fizetés rögzítve és az utalvány aktív. Az automatikus e-mailhez még nincs beállítva a küldőcím/API-kulcs." };

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.premiumautosiskola.hu";
  const voucherUrl = new URL(`/ajandekutalvany/kartya/${encodeURIComponent(order.voucher_code)}`, baseUrl).toString();
  const recipient = order.recipient_name ? `, ${escapeHtml(order.recipient_name)}` : "";
  const message = order.gift_message ? `<p style="margin:20px 0;padding:16px;border-left:3px solid #eab534;background:#f8f5eb;color:#17233a">${escapeHtml(order.gift_message)}</p>` : "";
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#17233a"><div style="background:#111c34;padding:32px;border-radius:20px;color:white"><p style="color:#f3c64f;letter-spacing:3px;font-size:12px;font-weight:bold">PRÉMIUM AUTÓSISKOLA</p><h1 style="font-size:30px;margin:12px 0">Egy új útra szóló ajándék${recipient}</h1><p style="color:#d5dbea;line-height:1.6">A befizetés megérkezett, az ajándékutalvány aktiválódott.</p><p style="font-size:24px;color:#f3c64f;font-weight:bold">${new Intl.NumberFormat("hu-HU").format(order.amount_huf)} Ft</p><p style="font-size:14px;color:#d5dbea">Az utalvány elméleti és gyakorlati képzés díjára használható fel.</p></div>${message}<p style="line-height:1.6">A személyre szabott, nyomtatható kártyát az alábbi gombbal nyithatod meg.</p><p><a href="${voucherUrl}" style="display:inline-block;background:#eab534;color:#111c34;padding:14px 22px;border-radius:10px;font-weight:bold;text-decoration:none">Ajándékkártya megnyitása és nyomtatása</a></p><p style="font-size:12px;color:#667085">Rendelési azonosító: ${escapeHtml(order.order_number)}</p></div>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [order.purchaser_email], subject: "Elkészült a Prémium Autósiskola ajándékutalványod", html }),
  });
  if (!response.ok) return { sent: false, message: "Az utalvány aktív, de az e-mail küldése nem sikerült. Ellenőrizd a levelezési beállításokat, majd próbáld újra." };
  return { sent: true, message: "A befizetést rögzítettem, az ajándékutalvány e-mailben elküldve." };
}

export async function markVoucherPaymentReceived(id: string) {
  if (!isUuid(id)) return { ok: false, message: "Érvénytelen rendelésazonosító." };
  const orderId = id;
  const { supabase } = await requireAdmin();
  const { data: row, error: loadError } = await supabase.from("gift_voucher_orders")
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,recipient_name,gift_message,payment_status")
    .eq("id", orderId).maybeSingle();
  if (loadError || !row) return { ok: false, message: "A rendelés nem található. Lehet, hogy az adatbázis-migráció még nincs alkalmazva." };
  if (row.payment_status !== "paid") {
    const { error } = await supabase.from("gift_voucher_orders").update({
      payment_status: "paid", voucher_status: "active", paid_at: new Date().toISOString(),
    }).eq("id", orderId).eq("payment_status", "pending");
    if (error) return { ok: false, message: "A fizetés állapotát nem sikerült menteni." };
  }
  const delivery = await sendVoucherEmail(row as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    email_status: delivery.sent ? "sent" : process.env.RESEND_API_KEY ? "failed" : "not_sent",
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
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,recipient_name,gift_message,payment_status")
    .eq("id", orderId).eq("payment_status", "paid").maybeSingle();
  if (error || !row) return { ok: false, message: "Ehhez a rendeléshez nem küldhető utalvány." };
  const delivery = await sendVoucherEmail(row as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    email_status: delivery.sent ? "sent" : process.env.RESEND_API_KEY ? "failed" : "not_sent",
    voucher_emailed_at: delivery.sent ? new Date().toISOString() : null,
  }).eq("id", orderId);
  revalidatePath("/admin/ajandekutalvanyok");
  return { ok: delivery.sent, message: delivery.message };
}
