"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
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

export type VoucherInvoiceUploadState = {
  error?: string;
  success?: string;
};

const invoiceBucket = "gift-voucher-invoices";
const maxInvoiceBytes = 3 * 1024 * 1024;

export async function uploadVoucherInvoice(
  _previousState: VoucherInvoiceUploadState,
  formData: FormData,
): Promise<VoucherInvoiceUploadState> {
  const orderId = String(formData.get("order_id") ?? "");
  if (!isUuid(orderId)) return { error: "Érvénytelen rendelésazonosító." };

  const file = formData.get("invoice_pdf");
  if (!(file instanceof File) || file.size === 0) return { error: "Válaszd ki a kiállított számla PDF-fájlját." };
  if (file.size > maxInvoiceBytes) return { error: "A számla PDF legfeljebb 3 MB lehet." };
  if (file.type !== "application/pdf") return { error: "Csak PDF-formátumú számla tölthető fel." };
  const fileHeader = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (fileHeader !== "%PDF-") return { error: "A kiválasztott fájl nem érvényes PDF-dokumentum." };

  const { supabase } = await requireAdmin();
  const { data: order, error: orderError } = await supabase.from("gift_voucher_orders")
    .select("id,order_number,payment_status,voucher_status")
    .eq("id", orderId).maybeSingle();
  if (orderError || !order) return { error: "A rendelés nem található." };
  if (order.payment_status !== "paid") return { error: "A számlát csak a befizetés adminisztrátori ellenőrzése után töltheted fel." };
  if (order.voucher_status !== "inactive") return { error: "Ehhez a rendeléshez az utalvány már aktiválva van; a számlafájl utólag nem cserélhető." };

  const safeFileName = file.name.replace(/[^\p{L}\p{N}._-]/gu, "_").slice(0, 120) || "szamla.pdf";
  const storagePath = `${order.order_number}/${crypto.randomUUID()}.pdf`;
  const adminClient = createAdminClient();
  const { error: uploadError } = await adminClient.storage.from(invoiceBucket).upload(
    storagePath,
    new Uint8Array(await file.arrayBuffer()),
    { contentType: "application/pdf", cacheControl: "0", upsert: false },
  );
  if (uploadError) return { error: "A számlát nem sikerült biztonságosan feltölteni. Ellenőrizd a tárhely-migrációt, majd próbáld újra." };

  const { data: updatedOrder, error: updateError } = await supabase.from("gift_voucher_orders")
    .update({
      invoice_file_path: storagePath,
      invoice_file_name: safeFileName,
      invoice_file_uploaded_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("payment_status", "paid")
    .eq("voucher_status", "inactive")
    .select("id")
    .maybeSingle();
  if (updateError || !updatedOrder) {
    await adminClient.storage.from(invoiceBucket).remove([storagePath]);
    return { error: "A számla feltöltődött, de a rendeléshez nem sikerült rögzíteni. Frissítsd az oldalt, és próbáld újra." };
  }

  revalidatePath("/admin/ajandekutalvanyok");
  return { success: `A számla biztonságosan feltöltve: ${safeFileName}. Az utalványt csak a számla dátumának megadása után tudod aktiválni és elküldeni.` };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

function isMicrosoftMailConfigured() {
  return Boolean(
    process.env.M365_TENANT_ID &&
    process.env.M365_CLIENT_ID &&
    process.env.M365_CLIENT_SECRET &&
    process.env.VOUCHER_FROM_EMAIL,
  );
}

export async function sendVoucherMailTest() {
  await requireAdmin();

  const tenantId = process.env.M365_TENANT_ID;
  const clientId = process.env.M365_CLIENT_ID;
  const clientSecret = process.env.M365_CLIENT_SECRET;
  const from = process.env.VOUCHER_FROM_EMAIL;
  const configured = isMicrosoftMailConfigured();

  if (!configured || !tenantId || !clientId || !clientSecret || !from) {
    return { ok: false, message: "A Microsoft 365 e-mailküldés Production-beállításai hiányosak." };
  }
  if (from.toLowerCase() !== "info@premiumautosiskola.hu") {
    return { ok: false, message: "A teszt biztonsági okból csak az info@premiumautosiskola.hu feladócímről futtatható." };
  }

  try {
    const tokenResponse = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
        scope: "https://graph.microsoft.com/.default",
      }),
    });
    if (!tokenResponse.ok) return { ok: false, message: "A Microsoft 365 hitelesítés sikertelen. Ellenőrizd az alkalmazás Production-beállításait." };
    const token = await tokenResponse.json() as { access_token?: string };
    if (!token.access_token) return { ok: false, message: "A Microsoft 365 nem adott küldési tokent." };

    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: "Tesztlevél – Prémium Autósiskola ajándékutalvány",
          body: {
            contentType: "Text",
            content: "Ez egy technikai tesztlevél. Nem tartozik hozzá vásárlás, rendelés vagy ajándékutalvány.",
          },
          toRecipients: [{ emailAddress: { address: "info@premiumautosiskola.hu" } }],
        },
        saveToSentItems: true,
      }),
    });
    if (!response.ok) return { ok: false, message: "A Microsoft Graph visszautasította a tesztküldést. Ellenőrizd a Mail.Send jogosultságot és az info@ postafiók-korlátozást." };
    return { ok: true, message: "A tesztlevél elküldésre került az info@premiumautosiskola.hu címre. Ellenőrizd a Beérkezett és a Levélszemét mappát." };
  } catch {
    return { ok: false, message: "A tesztlevélküldés nem érhető el. Ellenőrizd a Microsoft 365 beállításait és a hálózati kapcsolatot." };
  }
}

async function sendVoucherEmail(order: VoucherOrder) {
  const tenantId = process.env.M365_TENANT_ID;
  const clientId = process.env.M365_CLIENT_ID;
  const clientSecret = process.env.M365_CLIENT_SECRET;
  const from = process.env.VOUCHER_FROM_EMAIL;
  const configured = isMicrosoftMailConfigured();
  if (!configured || !tenantId || !clientId || !clientSecret || !from) {
    return { sent: false, configured: false, message: "Az utalvány aktív. Az automatikus e-mailhez még nincs beállítva a Microsoft 365 küldés." };
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.premiumautosiskola.hu";
  const voucherUrl = new URL(`/ajandekutalvany/kartya/${encodeURIComponent(order.voucher_code)}`, baseUrl).toString();
  const recipientName = order.recipient_name || order.billing_name || order.purchaser_name;
  const invoiceIssuedAt = formatGiftVoucherDate(order.invoice_issued_at);
  const validUntil = formatGiftVoucherDate(order.valid_until);
  const message = order.gift_message ? `<p style="margin:20px 0;padding:16px;border-left:3px solid #eab534;background:#f8f5eb;color:#17233a">${escapeHtml(order.gift_message)}</p>` : "";
  const amount = new Intl.NumberFormat("hu-HU").format(order.amount_huf);
  const logoUrl = new URL("/images/logoo.png", baseUrl).toString();
  const cityImageUrl = new URL("/images/ajandekutalvany-nyiregyhaza-szalag-eloeterben-termeszetes-auto-a4.png", baseUrl).toString();
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#17233a"><div style="overflow:hidden;background:#111c34;border-radius:20px;color:white"><img src="${logoUrl}" width="170" alt="Prémium Autósiskola" style="display:block;max-width:calc(100% - 48px);height:auto;margin:28px 24px 20px"><a href="${voucherUrl}" style="display:block;color:white;text-decoration:none"><img src="${cityImageUrl}" width="640" alt="Esti Nyíregyháza, két ezüst Prémium Autósiskola-tanulóautóval és piros masnival" style="display:block;width:100%;height:auto;border:0"><div style="padding:24px 28px 30px;background:#111c34;color:white"><p style="color:#f3c64f;letter-spacing:3px;font-size:12px;font-weight:bold;margin:0 0 10px">PRÉMIUM AUTÓSISKOLA · NYÍREGYHÁZA</p><h1 style="font-size:28px;line-height:1.2;margin:0 0 10px;color:#f3c64f">AJÁNDÉKUTALVÁNY</h1><p style="font-size:14px;color:#d5dbea;line-height:1.7;margin:0 0 16px">Fogadja sok szeretettel ajándékutalványunkat! Értékét a Prémium Autósiskolánál induló járművezető-képzés elméleti vagy gyakorlati díjába számítjuk be.</p><p style="font-size:26px;color:#f3c64f;font-weight:bold;margin:0 0 14px">${amount} Ft</p><p style="font-size:14px;color:#d5dbea;line-height:1.7;margin:0"><strong style="color:white">Névre szóló, nem átruházható utalvány: ${escapeHtml(recipientName)} részére.</strong><br>Felhasználásának feltétele a járművezető-képzésre történő beiratkozás és a képzési szerződés megkötése.<br>Készpénzre nem váltható.<br>A számla kiállítása: <strong style="color:white">${invoiceIssuedAt}</strong> · Felhasználható: <strong style="color:white">${validUntil}</strong>-ig (a számla kiállításától számított egy évig).</p><p style="margin:20px 0 0;padding:13px;border:1px solid #46536b;border-radius:10px;color:#d5dbea">Egyedi utalványkód<br><strong style="font-family:monospace;font-size:17px;color:#f3c64f;letter-spacing:1px">${escapeHtml(order.voucher_code)}</strong></p></div></a></div>${message}<p style="line-height:1.6">A személyre szabott kártyán a két tanulóautó, a piros masni és a nyomtatáshoz szükséges részletek is láthatók.</p><p><a href="${voucherUrl}" style="display:inline-block;background:#eab534;color:#111c34;padding:14px 22px;border-radius:10px;font-weight:bold;text-decoration:none">Ajándékkártya megnyitása és nyomtatása</a></p><p style="font-size:12px;color:#667085">Rendelési azonosító: ${escapeHtml(order.order_number)}</p></div>`;

  try {
    const tokenResponse = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
        scope: "https://graph.microsoft.com/.default",
      }),
    });
    if (!tokenResponse.ok) return { sent: false, configured: true, message: "Az utalvány aktív, de a Microsoft 365 hitelesítése sikertelen. Ellenőrizd az alkalmazásbeállításokat." };
    const token = await tokenResponse.json() as { access_token?: string };
    if (!token.access_token) return { sent: false, configured: true, message: "Az utalvány aktív, de a Microsoft 365 nem adott küldési tokent. Ellenőrizd a jogosultságokat." };

    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: "Elkészült a Prémium Autósiskola ajándékutalványod",
          body: { contentType: "HTML", content: html },
          toRecipients: [{ emailAddress: { address: order.purchaser_email } }],
          replyTo: [{ emailAddress: { address: "info@premiumautosiskola.hu" } }],
        },
        saveToSentItems: true,
      }),
    });
    if (!response.ok) return { sent: false, configured: true, message: "Az utalvány aktív, de a Microsoft 365 e-mailküldése nem sikerült. Ellenőrizd a Mail.Send jogosultságot és a küldőpostafiókot." };
    return { sent: true, configured: true, message: "A befizetést rögzítettem, az ajándékutalvány e-mailben elküldve." };
  } catch {
    return { sent: false, configured: true, message: "Az utalvány aktív, de a Microsoft 365 e-mailküldése nem érhető el. Ellenőrizd a beállításokat, majd próbáld újra." };
  }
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
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,billing_name,recipient_name,gift_message,payment_status,voucher_status,invoice_issued_at,invoice_file_path")
    .eq("id", orderId).maybeSingle();
  if (loadError || !row) return { ok: false, message: "A rendelés nem található." };
  if (row.payment_status !== "paid") return { ok: false, message: "A számlát és az utalványt csak a befizetés rögzítése után aktiváld." };
  if (!row.invoice_file_path) return { ok: false, message: "Az utalvány aktiválásához előbb töltsd fel a számla PDF-fájlját." };
  if (row.voucher_status !== "inactive" || row.invoice_issued_at) return { ok: false, message: "Az utalvány már aktiválva van; e-mailküldési hiba esetén használd az újraküldés gombot." };
  const validUntil = giftVoucherValidUntil(invoiceIssuedAt);
  if (validUntil < budapestToday()) return { ok: false, message: "A megadott számladátum alapján az utalvány már lejárt. Ellenőrizd a kiállítás dátumát." };
  const { data: activatedOrder, error } = await supabase.from("gift_voucher_orders").update({
    invoice_issued_at: invoiceIssuedAt, voucher_status: "active", valid_until: validUntil,
  }).eq("id", orderId).eq("payment_status", "paid").eq("voucher_status", "inactive")
    .is("invoice_issued_at", null).not("invoice_file_path", "is", null).select("id").maybeSingle();
  if (error || !activatedOrder) return { ok: false, message: "A számla dátumát nem sikerült rögzíteni vagy az utalvány állapota közben megváltozott." };
  const delivery = await sendVoucherEmail({ ...row, invoice_issued_at: invoiceIssuedAt, valid_until: validUntil } as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    email_status: delivery.sent ? "sent" : delivery.configured ? "failed" : "not_sent",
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
    .select("id,order_number,voucher_code,amount_huf,purchaser_name,purchaser_email,billing_name,recipient_name,gift_message,payment_status,invoice_issued_at,valid_until,invoice_file_path")
    .eq("id", orderId).eq("payment_status", "paid").eq("voucher_status", "active").maybeSingle();
  if (error || !row || !row.invoice_issued_at) return { ok: false, message: "Ehhez a rendeléshez nincs rögzítve számlakiállítási dátum." };
  if (!row.invoice_file_path) return { ok: false, message: "Az e-mail újraküldéséhez előbb töltsd fel a számla PDF-fájlját." };
  const validUntil = row.valid_until ?? giftVoucherValidUntil(row.invoice_issued_at);
  if (validUntil < budapestToday()) return { ok: false, message: "Ez az utalvány már lejárt; újraküldés előtt ellenőrizd a státuszát." };
  const delivery = await sendVoucherEmail({ ...row, invoice_issued_at: row.invoice_issued_at, valid_until: validUntil } as VoucherOrder);
  await supabase.from("gift_voucher_orders").update({
    valid_until: validUntil,
    email_status: delivery.sent ? "sent" : delivery.configured ? "failed" : "not_sent",
    voucher_emailed_at: delivery.sent ? new Date().toISOString() : null,
  }).eq("id", orderId);
  revalidatePath("/admin/ajandekutalvanyok");
  return { ok: delivery.sent, message: delivery.message };
}
