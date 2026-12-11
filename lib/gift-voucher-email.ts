import { formatGiftVoucherDate } from "@/lib/gift-vouchers";

export const giftVoucherEmailSubject = "Elkészült a Prémium Autósiskola ajándékutalványod";

export type GiftVoucherEmailOrder = {
  order_number: string;
  voucher_code: string;
  amount_huf: number;
  purchaser_name: string;
  billing_name: string;
  recipient_name: string | null;
  gift_message: string | null;
  invoice_issued_at: string;
  valid_until: string;
};

export function escapeVoucherEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export function buildGiftVoucherEmailHtml(order: GiftVoucherEmailOrder, baseUrl: string) {
  const recipientName = order.recipient_name || order.billing_name || order.purchaser_name;
  const amount = new Intl.NumberFormat("hu-HU").format(order.amount_huf);
  const invoiceIssuedAt = formatGiftVoucherDate(order.invoice_issued_at);
  const validUntil = formatGiftVoucherDate(order.valid_until);
  const logoUrl = new URL("/print/brand/premiumautosiskola-logo-gold-gradient-transparent-master-preview.png", baseUrl).toString();
  const voucherUrl = new URL(`/ajandekutalvany/kartya/${encodeURIComponent(order.voucher_code)}`, baseUrl).toString();
  const note = order.gift_message
    ? `<blockquote style="margin:20px 0;padding:14px 18px;border-left:3px solid #e9bd50;background:#f8f5eb;color:#17233a">${escapeVoucherEmailHtml(order.gift_message)}</blockquote>`
    : "";

  return `<div style="max-width:680px;margin:0 auto;padding:24px;font-family:Verdana,Geneva,sans-serif;color:#14213a;background:#fff"><div style="padding:24px 28px;border-radius:18px 18px 0 0;background:#07142b;color:#fff"><img src="${escapeVoucherEmailHtml(logoUrl)}" width="185" alt="Prémium Autósiskola" style="display:block;width:185px;max-width:100%;height:auto"><p style="margin:22px 0 8px;color:#e9bd50;font-size:12px;font-weight:bold;letter-spacing:2px">PRÉMIUM AUTÓSISKOLA · NYÍREGYHÁZA</p><h1 style="margin:0;color:#e9bd50;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2">Elkészült az ajándékutalvány</h1></div><div style="padding:24px 28px;border:1px solid #e8e2d3;border-top:0;border-radius:0 0 18px 18px"><p style="font-size:16px;line-height:1.7">Köszönjük a bizalmát! Az ajándékutalvány elkészült, és a nyomtatásra kész, A4-es PDF-et csatoltuk ehhez az e-mailhez.</p><p style="line-height:1.8"><strong>Utalvány értéke:</strong> ${amount} Ft<br><strong>Megajándékozott:</strong> ${escapeVoucherEmailHtml(recipientName)}<br><strong>Utalványkód:</strong> ${escapeVoucherEmailHtml(order.voucher_code)}<br><strong>Kiállítás:</strong> ${invoiceIssuedAt}<br><strong>Felhasználható:</strong> ${validUntil}-ig</p>${note}<p style="line-height:1.7">A csatolmányok között az utalvány mellett megtalálja a rendeléshez tartozó számla PDF-másolatát is. Az utalvány névre szóló, nem átruházható, a számla dátumától számított egy évig használható fel; a képzésre történő beiratkozáskor külön képzési szerződés szükséges.</p><p style="margin:26px 0"><a href="${escapeVoucherEmailHtml(voucherUrl)}" style="display:inline-block;padding:14px 22px;border-radius:10px;background:#e9bd50;color:#07142b;font-weight:bold;text-decoration:none">Utalvány megnyitása és nyomtatása</a></p><p style="font-size:13px;line-height:1.6;color:#667085">Ha kérdése van, válaszoljon erre a levélre, vagy keressen minket a +36 30 235 2597 telefonszámon.</p><p style="margin-bottom:0;font-size:12px;color:#8a93a3">Rendelési azonosító: ${escapeVoucherEmailHtml(order.order_number)} · Prémium Autósiskola, Nyíregyháza</p></div></div>`;
}
