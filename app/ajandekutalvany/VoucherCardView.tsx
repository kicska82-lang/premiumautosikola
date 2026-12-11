import Image from "next/image";

type VoucherCardViewProps = {
  recipientName: string;
  amountHuf: number;
  voucherCode: string;
  giftMessage?: string | null;
  expired?: boolean;
  sample?: boolean;
};

const schoolLogo = "/print/brand/premiumautosiskola-logo-gold-gradient-transparent-master-preview.png";
const voucherBackground = "/images/ajandekutalvany-nyiregyhaza-a4-hatter.png";
const defaultGiftMessage = "Sok sikert kívánunk a jogosítvány megszerzéséhez!";

export default function VoucherCardView({
  recipientName,
  amountHuf,
  voucherCode,
  giftMessage,
  expired = false,
  sample = false,
}: VoucherCardViewProps) {
  const amount = new Intl.NumberFormat("hu-HU").format(amountHuf);
  const personalizedMessage = giftMessage?.trim() || defaultGiftMessage;

  return (
    <article
      className="gift-voucher-print-page"
      aria-label={sample ? "Ajándékutalvány-minta" : "Prémium Autósiskola ajándékutalvány"}
    >
      <Image
        src={voucherBackground}
        alt=""
        fill
        preload
        sizes="(max-width: 760px) 100vw, 1100px"
        className="gift-voucher-background"
      />

      <div aria-hidden="true" className="gift-voucher-frame gift-voucher-frame-outer" />
      <div aria-hidden="true" className="gift-voucher-frame gift-voucher-frame-inner" />

      <Image src={schoolLogo} alt="" width={1600} height={493} className="gift-voucher-roof-logo gift-voucher-roof-logo-left" />
      <Image src={schoolLogo} alt="" width={1600} height={493} className="gift-voucher-roof-logo gift-voucher-roof-logo-right" />

      <section className="gift-voucher-panel" aria-label="Az ajándékutalvány adatai">
        <Image src={schoolLogo} alt="Prémium Autósiskola" width={1600} height={493} className="gift-voucher-school-logo" />
        <div aria-hidden="true" className="gift-voucher-panel-rule" />

        {expired && <p className="gift-voucher-expired">LEJÁRT UTALVÁNY</p>}

        <h1 className="gift-voucher-title">AJÁNDÉKUTALVÁNY</h1>
        <p className="gift-voucher-subtitle">Elméleti vagy gyakorlati képzés díjához</p>

        <p className="gift-voucher-label gift-voucher-amount-label">UTALVÁNY ÉRTÉKE</p>
        <p className="gift-voucher-amount">{amount} Ft</p>
        <div aria-hidden="true" className="gift-voucher-amount-rule" />

        <p className="gift-voucher-label gift-voucher-recipient-label">AJÁNDÉKOZOTT</p>
        <p className="gift-voucher-recipient">{recipientName}</p>
        <p className="gift-voucher-message">{personalizedMessage}</p>

        <p className="gift-voucher-label gift-voucher-code-label">EGYEDI UTALVÁNYKÓD</p>
        <p className="gift-voucher-code">{voucherCode}</p>
      </section>

      <footer className="gift-voucher-footer">
        <p>Felhasználható elméleti vagy gyakorlati járművezetői képzés díjára; beiratkozás és külön képzési szerződés szükséges.</p>
        <p>Névre szóló; nem átruházható, nem visszaváltható, készpénzre nem váltható. A számla dátumától 1 évig érvényes.</p>
        <p>Az utalványkód a számla rögzítését követően aktiválódik. Prémium Autósiskola · Nyíregyháza · info@premiumautosiskola.hu · +36 30 235 2597</p>
      </footer>
    </article>
  );
}
