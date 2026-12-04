"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export type GiftVoucherFormState = {
  error?: string;
  emailWarning?: string;
  emailSent?: boolean;
  orderNumber?: string;
  success?: boolean;
};

export type VoucherWithdrawalState = {
  error?: string;
  success?: boolean;
  reference?: string;
  receivedAt?: string;
};

const recentSubmissions = new Map<string, { count: number; expiresAt: number }>();
const recentWithdrawals = new Map<string, { count: number; expiresAt: number }>();

const clean = (value: FormDataEntryValue | undefined) => typeof value === "string" ? value.trim() : "";

async function sendOrderConfirmationEmail(input: {
  orderNumber: string;
  purchaserName: string;
  purchaserEmail: string;
  amountHuf: number;
}) {
  const tenantId = process.env.M365_TENANT_ID;
  const clientId = process.env.M365_CLIENT_ID;
  const clientSecret = process.env.M365_CLIENT_SECRET;
  const from = process.env.VOUCHER_FROM_EMAIL;
  if (!tenantId || !clientId || !clientSecret || from?.toLowerCase() !== "info@premiumautosiskola.hu") {
    return false;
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
    if (!tokenResponse.ok) return false;
    const token = await tokenResponse.json() as { access_token?: string };
    if (!token.access_token) return false;

    const amount = new Intl.NumberFormat("hu-HU").format(input.amountHuf);
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.premiumautosiskola.hu";
    const termsUrl = new URL("/ajandekutalvany/feltetelek", baseUrl).toString();
    const withdrawalUrl = new URL("/ajandekutalvany/elallas", baseUrl).toString();
    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: `Ajándékutalvány-rendelés visszaigazolása – ${input.orderNumber}`,
          body: {
            contentType: "Text",
            content: `Kedves ${input.purchaserName}!\n\nRögzítettük az ajándékutalvány-rendelésedet.\n\nRendelési azonosító: ${input.orderNumber}\nUtalvány értéke: ${amount} Ft\nKedvezményezett: Prémium Autósiskola\nBankszámlaszám: 10410400-00000190-33608936\nKözlemény: ${input.orderNumber}\n\nFontos: ez a megrendelés kizárólag az ajándékutalvány megvásárlására vonatkozik. A megajándékozott ettől még nem iratkozik be járművezetői képzésre, és képzési szerződés sem jön létre; a képzésre külön kell jelentkeznie, és annak feltételeiről külön képzési szerződés készül.\n\nA befizetés ellenőrzése és a számla kiállítása után aktiváljuk, majd erre az e-mail-címre küldjük a nyomtatható ajándékkártyát. Az utalvány a számla kiállításától számított 1 évig, a megnevezett személy részére használható fel; nem átruházható és készpénzre nem váltható. A kötelező jogszabályi fogyasztói jogok fennmaradnak.\n\nVásárlási feltételek: ${termsUrl}\nElállás a szerződéstől: ${withdrawalUrl}\n\nKérdés esetén: info@premiumautosiskola.hu, +36 20 313 7137\n\nPrémium Autósiskola`,
          },
          toRecipients: [{ emailAddress: { address: input.purchaserEmail } }],
          replyTo: [{ emailAddress: { address: "info@premiumautosiskola.hu" } }],
        },
        saveToSentItems: true,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function submitGiftVoucherOrder(
  _previousState: GiftVoucherFormState,
  formData: FormData,
): Promise<GiftVoucherFormState> {
  const raw = Object.fromEntries(formData.entries());
  const data = {
    amount_huf: Number(raw.amount_huf),
    purchaser_name: clean(raw.purchaser_name),
    purchaser_email: clean(raw.purchaser_email),
    billing_name: clean(raw.billing_name),
    billing_postal_code: clean(raw.billing_postal_code),
    billing_city: clean(raw.billing_city),
    billing_address: clean(raw.billing_address),
    billing_tax_number: clean(raw.billing_tax_number),
    gift_message: clean(raw.gift_message),
  };
  const valid = Number.isInteger(data.amount_huf) && data.amount_huf >= 1000 && data.amount_huf <= 2_000_000
    && data.purchaser_name.length >= 2 && data.purchaser_name.length <= 150
    && data.purchaser_email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.purchaser_email)
    && data.billing_name.length >= 2 && data.billing_name.length <= 150
    && data.billing_postal_code.length >= 4 && data.billing_postal_code.length <= 12
    && data.billing_city.length >= 2 && data.billing_city.length <= 100
    && data.billing_address.length >= 4 && data.billing_address.length <= 200
    && data.billing_tax_number.length <= 30 && data.gift_message.length <= 240
    && raw.privacy_consent === "on" && raw.purchase_terms === "on" && clean(raw.honeypot) === "";
  if (!valid) {
    return { error: "Ellenőrizd a megadott adatokat és a kötelező hozzájárulásokat." };
  }
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const now = Date.now();
  const attempt = recentSubmissions.get(ip);
  if (attempt && attempt.expiresAt > now && attempt.count >= 3) {
    return { error: "Rövid időn belül túl sok rendelési kísérlet érkezett. Kérjük, próbáld újra később." };
  }
  recentSubmissions.set(ip, attempt && attempt.expiresAt > now
    ? { count: attempt.count + 1, expiresAt: attempt.expiresAt }
    : { count: 1, expiresAt: now + 30 * 60 * 1000 });
  if (recentSubmissions.size > 2000) {
    for (const [key, value] of recentSubmissions) if (value.expiresAt <= now) recentSubmissions.delete(key);
  }
  const orderNumber = `PAU-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
  const voucherCode = `PA-${randomBytes(10).toString("hex").toUpperCase()}`;

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("gift_voucher_orders").insert({
      order_number: orderNumber,
      voucher_code: voucherCode,
      amount_huf: data.amount_huf,
      purchaser_name: data.purchaser_name,
      purchaser_email: data.purchaser_email,
      billing_name: data.billing_name,
      billing_postal_code: data.billing_postal_code,
      billing_city: data.billing_city,
      billing_address: data.billing_address,
      billing_tax_number: data.billing_tax_number || null,
      recipient_name: data.billing_name,
      gift_message: data.gift_message || null,
      payment_status: "pending",
      voucher_status: "inactive",
      email_status: "not_sent",
      remaining_huf: data.amount_huf,
      terms_version: "gift-voucher-terms-2026-12-04",
    });
    if (error) {
      if (error.code === "23505") return { error: "A rendelés azonosítója ütközött. Kérjük, küldd el újra az űrlapot." };
      return { error: "A rendelést most nem sikerült rögzíteni. Próbáld újra később, vagy írj nekünk e-mailt." };
    }
  } catch {
    return { error: "Az ajándékutalvány-rendelés adatbázisa még nincs élesítve. Hamarosan újra próbálhatod." };
  }

  const emailSent = await sendOrderConfirmationEmail({
    orderNumber,
    purchaserName: data.purchaser_name,
    purchaserEmail: data.purchaser_email,
    amountHuf: data.amount_huf,
  });
  return {
    success: true,
    orderNumber,
    emailSent,
    emailWarning: emailSent ? undefined : "A rendelést rögzítettük, de az e-mailes visszaigazolást nem sikerült elküldeni. Mentsd el a rendelési azonosítót és az alábbi utalási adatokat; segítségért írj az info@premiumautosiskola.hu címre.",
  };
}

async function sendVoucherWithdrawalReceipt(input: {
  reference: string;
  orderNumber: string;
  consumerName: string;
  consumerEmail: string;
  postalAddress: string;
  receivedAt: string;
  declaration: string;
}) {
  const tenantId = process.env.M365_TENANT_ID;
  const clientId = process.env.M365_CLIENT_ID;
  const clientSecret = process.env.M365_CLIENT_SECRET;
  const from = process.env.VOUCHER_FROM_EMAIL;
  if (!tenantId || !clientId || !clientSecret || from?.toLowerCase() !== "info@premiumautosiskola.hu") return false;

  try {
    const tokenResponse = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default" }),
    });
    if (!tokenResponse.ok) return false;
    const token = await tokenResponse.json() as { access_token?: string };
    if (!token.access_token) return false;

    const content = `ÁTVÉTELI ELISMERVÉNY – elektronikus elállási nyilatkozat\n\nNyilatkozat-azonosító: ${input.reference}\nBeérkezés dátuma és időpontja (Europe/Budapest): ${input.receivedAt}\n\nA nyilatkozat tartalma:\n${input.declaration}\n\nFogyasztó neve: ${input.consumerName}\nRendelési/szerződésazonosító: ${input.orderNumber}\nVisszaigazolási e-mail-cím: ${input.consumerEmail}${input.postalAddress ? `\nPostai cím: ${input.postalAddress}` : ""}\n\nEzt az üzenetet a Prémium Oktatás Kft. elektronikus átvételi elismervényként küldi. Kérjük, őrizd meg. Ha elírást találsz a megadott adatokban, válaszolj erre az e-mailre, vagy írj az info@premiumautosiskola.hu címre.\n\nPrémium Autósiskola`;
    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: `Elállási nyilatkozat átvételi elismervénye – ${input.orderNumber} – ${input.reference}`,
          body: { contentType: "Text", content },
          toRecipients: [{ emailAddress: { address: input.consumerEmail } }],
          bccRecipients: [{ emailAddress: { address: "info@premiumautosiskola.hu" } }],
          replyTo: [{ emailAddress: { address: "info@premiumautosiskola.hu" } }],
        },
        saveToSentItems: true,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function submitVoucherWithdrawal(
  _previousState: VoucherWithdrawalState,
  formData: FormData,
): Promise<VoucherWithdrawalState> {
  const consumerName = clean(formData.get("consumer_name") ?? undefined);
  const consumerEmail = clean(formData.get("consumer_email") ?? undefined);
  const orderNumber = clean(formData.get("order_number") ?? undefined).toUpperCase();
  const postalAddress = clean(formData.get("postal_address") ?? undefined);
  const declaration = "Elállok a megadott azonosítójú ajándékutalvány-vásárlási szerződéstől.";
  const honeypot = clean(formData.get("website") ?? undefined);
  const valid = consumerName.length >= 2 && consumerName.length <= 150
    && consumerEmail.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(consumerEmail)
    && /^PAU-\d{4}-[A-F0-9]{10}$/.test(orderNumber)
    && postalAddress.length <= 250
    && formData.get("confirm_declaration") === "on"
    && honeypot === "";
  if (!valid) return { error: "Ellenőrizd a nevedet, e-mail-címedet, rendelési azonosítót és a nyilatkozat megerősítését." };

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const nowMs = Date.now();
  const attempt = recentWithdrawals.get(ip);
  if (attempt && attempt.expiresAt > nowMs && attempt.count >= 3) {
    return { error: "Rövid időn belül túl sok nyilatkozat érkezett. Kérjük, próbáld újra később, vagy írj az info@premiumautosiskola.hu címre." };
  }
  recentWithdrawals.set(ip, attempt && attempt.expiresAt > nowMs
    ? { count: attempt.count + 1, expiresAt: attempt.expiresAt }
    : { count: 1, expiresAt: nowMs + 30 * 60 * 1000 });

  const now = new Date(nowMs);
  const receivedAt = new Intl.DateTimeFormat("hu-HU", {
    timeZone: "Europe/Budapest",
    dateStyle: "long",
    timeStyle: "long",
  }).format(now);
  const reference = `PA-EL-${now.getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  const emailSent = await sendVoucherWithdrawalReceipt({
    reference, orderNumber, consumerName, consumerEmail, postalAddress, receivedAt, declaration,
  });
  if (!emailSent) {
    return { error: "Az átvételi elismervényt most nem sikerült elküldeni, ezért az online nyilatkozat beérkezését nem tudjuk visszaigazolni. Kérjük, küldd el a nyilatkozatot az info@premiumautosiskola.hu címre, és őrizd meg az elküldött levelet." };
  }
  return { success: true, reference, receivedAt };
}
