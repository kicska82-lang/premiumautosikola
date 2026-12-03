"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export type GiftVoucherFormState = {
  error?: string;
  orderNumber?: string;
  success?: boolean;
};

const recentSubmissions = new Map<string, { count: number; expiresAt: number }>();

const clean = (value: FormDataEntryValue | undefined) => typeof value === "string" ? value.trim() : "";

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
    recipient_name: clean(raw.recipient_name),
    gift_message: clean(raw.gift_message),
  };
  const valid = Number.isInteger(data.amount_huf) && data.amount_huf >= 1000 && data.amount_huf <= 2_000_000
    && data.purchaser_name.length >= 2 && data.purchaser_name.length <= 150
    && data.purchaser_email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.purchaser_email)
    && data.billing_name.length >= 2 && data.billing_name.length <= 150
    && data.billing_postal_code.length >= 4 && data.billing_postal_code.length <= 12
    && data.billing_city.length >= 2 && data.billing_city.length <= 100
    && data.billing_address.length >= 4 && data.billing_address.length <= 200
    && data.billing_tax_number.length <= 30 && data.recipient_name.length <= 150 && data.gift_message.length <= 240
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
      recipient_name: data.recipient_name || null,
      gift_message: data.gift_message || null,
      payment_status: "pending",
      voucher_status: "inactive",
      email_status: "not_sent",
      remaining_huf: data.amount_huf,
    });
    if (error) {
      if (error.code === "23505") return { error: "A rendelés azonosítója ütközött. Kérjük, küldd el újra az űrlapot." };
      return { error: "A rendelést most nem sikerült rögzíteni. Próbáld újra később, vagy írj nekünk e-mailt." };
    }
  } catch {
    return { error: "Az ajándékutalvány-rendelés adatbázisa még nincs élesítve. Hamarosan újra próbálhatod." };
  }

  return { success: true, orderNumber };
}
