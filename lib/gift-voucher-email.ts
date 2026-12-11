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

export type GiftVoucherOrderConfirmation = {
  orderNumber: string;
  purchaserName: string;
  amountHuf: number;
};

export function giftVoucherOrderEmailSubject(orderNumber: string) {
  return `Ajándékutalvány-rendelés visszaigazolása – ${orderNumber}`;
}

export function buildGiftVoucherOrderConfirmationHtml(input: GiftVoucherOrderConfirmation, baseUrl: string) {
  const purchaserName = escapeVoucherEmailHtml(input.purchaserName);
  const orderNumber = escapeVoucherEmailHtml(input.orderNumber);
  const amount = new Intl.NumberFormat("hu-HU").format(input.amountHuf);
  const logoUrl = escapeVoucherEmailHtml(new URL("/print/brand/premiumautosiskola-logo-gold-gradient-transparent-master-preview.png", baseUrl).toString());
  const termsUrl = escapeVoucherEmailHtml(new URL("/ajandekutalvany/feltetelek", baseUrl).toString());
  const withdrawalUrl = escapeVoucherEmailHtml(new URL("/ajandekutalvany/elallas", baseUrl).toString());

  return `<div style="margin:0;padding:24px 12px;background:#e8edf5;font-family:Verdana,Geneva,sans-serif;color:#14213a">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse"><tbody><tr><td align="center">
      <table role="presentation" width="680" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:680px;border-collapse:separate;border-spacing:0;background:#ffffff;border:1px solid #d5deeb;border-radius:18px;overflow:hidden">
        <tbody>
          <tr><td style="padding:28px 32px;background:#07142b;color:#ffffff">
            <img src="${logoUrl}" width="185" alt="Prémium Autósiskola" style="display:block;width:185px;max-width:100%;height:auto;border:0">
            <p style="margin:22px 0 8px;color:#e9bd50;font-size:12px;line-height:1.5;font-weight:bold;letter-spacing:2px">PRÉMIUM AUTÓSISKOLA · NYÍREGYHÁZA</p>
            <h1 style="margin:0;color:#e9bd50;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2">Köszönjük a rendelésed!</h1>
          </td></tr>
          <tr><td style="padding:28px 32px">
            <p style="margin:0 0 14px;font-size:16px;line-height:1.7">Kedves ${purchaserName}!</p>
            <p style="margin:0 0 22px;font-size:16px;line-height:1.7">Rögzítettük az ajándékutalvány-rendelésedet. Az átutaláshoz szükséges adatokat alább találod.</p>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;border-collapse:separate;border-spacing:0;background:#f8f5eb;border:1px solid #eadcae;border-radius:12px">
              <tbody><tr><td style="padding:16px 18px;font-size:14px;line-height:1.8;color:#14213a">
                <strong>Rendelési azonosító:</strong> ${orderNumber}<br>
                <strong>Ajándékutalvány értéke:</strong> ${amount} Ft
              </td></tr></tbody>
            </table>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;border-collapse:separate;border-spacing:0;background:#f7f9fc;border:1px solid #d5deeb;border-radius:12px">
              <tbody><tr><td style="padding:18px 20px">
                <p style="margin:0 0 12px;color:#98741b;font-size:12px;line-height:1.5;font-weight:bold;letter-spacing:1.5px">ÁTUTALÁSI ADATOK</p>
                <p style="margin:0;font-size:15px;line-height:1.85;color:#14213a"><strong>Kedvezményezett:</strong> Prémium Autósiskola<br><strong>Bankszámlaszám:</strong> 10410400-00000190-33608936<br><strong>Közlemény:</strong> ${orderNumber}</p>
                <p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#667085">Kérjük, a rendelési azonosítót pontosan másold be a közleménybe, hogy a befizetést be tudjuk azonosítani.</p>
              </td></tr></tbody>
            </table>
            <p style="margin:0 0 14px;font-size:15px;line-height:1.7;color:#14213a"><strong>Fontos tudnivaló:</strong> ez a megrendelés kizárólag az ajándékutalvány megvásárlására vonatkozik. A megajándékozott ettől még nem iratkozik be járművezetői képzésre, és képzési szerződés sem jön létre; a képzésre külön kell jelentkeznie, és annak feltételeiről külön képzési szerződés készül.</p>
            <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#14213a">A befizetés ellenőrzése és a számla kiállítása után aktiváljuk az utalványt, majd erre az e-mail-címre küldjük el a nyomtatható ajándékkártyát. Az utalvány a számla kiállításától számított 1 évig, a megnevezett személy részére használható fel; nem átruházható és készpénzre nem váltható. A kötelező jogszabályi fogyasztói jogok fennmaradnak.</p>
            <p style="margin:0 0 24px;font-size:14px;line-height:1.8"><a href="${termsUrl}" style="color:#896710;font-weight:bold;text-decoration:underline">Vásárlási feltételek</a><span style="color:#8a93a3">&nbsp;&nbsp;·&nbsp;&nbsp;</span><a href="${withdrawalUrl}" style="color:#896710;font-weight:bold;text-decoration:underline">Elállási tájékoztató</a></p>
            <p style="margin:0 0 6px;font-size:14px;line-height:1.7;color:#667085">Kérdés esetén válaszolj erre az e-mailre, vagy írj nekünk:</p>
            <p style="margin:0;font-size:14px;line-height:1.8"><a href="mailto:info@premiumautosiskola.hu" style="color:#896710;font-weight:bold;text-decoration:underline">info@premiumautosiskola.hu</a><br><a href="tel:+36203137137" style="color:#896710;font-weight:bold;text-decoration:underline">+36 20 313 7137</a></p>
            <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e8e2d3;font-size:12px;line-height:1.6;color:#8a93a3">Prémium Autósiskola · Nyíregyháza</p>
          </td></tr>
        </tbody>
      </table>
    </td></tr></tbody></table>
  </div>`;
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
