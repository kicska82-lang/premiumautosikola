import Image from "next/image";
import { formatGiftVoucherDate } from "@/lib/gift-vouchers";

type VoucherCardViewProps = {
  recipientName: string;
  amountHuf: number;
  voucherCode: string;
  validUntil: string;
  invoiceIssuedAt?: string | null;
  giftMessage?: string | null;
  expired?: boolean;
  sample?: boolean;
};

export default function VoucherCardView({
  recipientName,
  amountHuf,
  voucherCode,
  validUntil,
  invoiceIssuedAt,
  giftMessage,
  expired = false,
  sample = false,
}: VoucherCardViewProps) {
  const amount = new Intl.NumberFormat("hu-HU").format(amountHuf);

  return (
    <article className="gift-voucher-print-page relative isolate mx-auto flex min-h-[500px] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-amber-300/70 bg-[#111c34] p-7 text-white shadow-2xl sm:min-h-[540px] sm:p-12 print:min-h-[0] print:max-w-none print:rounded-none print:p-10 print:shadow-none print:[print-color-adjust:exact]">
      <Image
        src="/images/ajandekutalvany-nyiregyhaza-szalag-eloeterben-termeszetes-auto-a4.png"
        alt=""
        fill
        preload
        sizes="(max-width: 768px) 100vw, 768px"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="gift-voucher-overlay absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,15,34,.74)_0%,rgba(5,15,34,.48)_55%,rgba(5,15,34,.18)_100%),linear-gradient(180deg,rgba(5,15,34,.05)_0%,rgba(5,15,34,.14)_55%,rgba(5,15,34,.65)_100%)]" />

      <div className="gift-voucher-primary relative z-20 flex-1 pr-16 sm:pr-20">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-amber-300 sm:text-xs">Prémium Autósiskola · Nyíregyháza</p>
        {sample ? (
          <p className="mt-3 inline-flex rounded-full border border-amber-200/50 bg-black/35 px-3 py-1 text-[10px] font-black uppercase tracking-[.16em] text-amber-100">Minta · nem váltható be</p>
        ) : (
          <p className={`mt-3 inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${expired ? "bg-rose-500/25 text-rose-100" : "bg-emerald-500/20 text-emerald-100"}`}>
            {expired ? "Lejárt utalvány" : "Aktív utalvány"}
          </p>
        )}

        <div className="mt-8 border-y border-dashed border-white/35 py-7 sm:mt-10 sm:py-9">
          <h1 className="text-3xl font-black leading-tight text-[#f3c64f] sm:text-5xl">AJÁNDÉKUTALVÁNY</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">Fogadja sok szeretettel ajándékutalványunkat! Értékét a Prémium Autósiskolánál induló járművezető-képzés elméleti vagy gyakorlati díjába számítjuk be.</p>
          <p className="mt-4 text-base text-slate-100 sm:text-lg">Szeretettel <strong>{recipientName}</strong> részére</p>
          {giftMessage && <p className="mt-3 max-w-xl whitespace-pre-wrap text-sm leading-6 text-slate-100 sm:text-base">{giftMessage}</p>}
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-5 sm:mt-8">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-300 sm:text-xs">Érték</p><p className="mt-1 text-3xl font-black text-amber-300 sm:text-4xl">{amount} Ft</p></div>
          <div className="text-left sm:text-right"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-300 sm:text-xs">Egyedi azonosító</p><p className="mt-1 font-mono text-sm font-bold tracking-wider sm:text-lg">{voucherCode}</p></div>
        </div>

      </div>

      <p className="gift-voucher-terms relative z-20 mt-6 w-full max-w-full rounded-xl border border-white/20 bg-[#071226]/90 p-3 text-xs leading-5 text-slate-100 sm:mt-8 sm:p-4 sm:text-sm sm:leading-6">
          <strong className="text-white">Az utalvány névre szóló, kizárólag {recipientName} használhatja fel, és nem átruházható.</strong> Felhasználásának feltétele a járművezető-képzésre történő beiratkozás és a képzési szerződés megkötése. Készpénzre nem váltható. {invoiceIssuedAt && <>A számla kiállítása: <strong className="text-white">{formatGiftVoucherDate(invoiceIssuedAt)}</strong>. </>}Felhasználható: <strong className="text-white">{formatGiftVoucherDate(validUntil)}</strong>-ig (a számla kiállításától számított egy évig).
      </p>

      <div className="relative z-20 mt-4 flex items-end justify-between gap-4 border-t border-white/25 pt-3 sm:mt-5">
          <div><p className="text-sm font-bold">Prémium Autósiskola</p><p className="mt-1 text-[10px] text-slate-200 sm:text-xs">info@premiumautosiskola.hu · +36 30 235 2597</p></div>
          <div className="gift-voucher-barcode flex h-10 shrink-0 items-end gap-[3px] opacity-90" aria-label="Azonosítót jelölő díszítő vonalkód" aria-hidden="true">{[2,1,3,1,1,4,2,1,3,2,1,2,4,1,1,3,2,1,4,1,2,3,1,1,3,2,4,1].map((width, i) => <i key={i} style={{ width }} className="h-10 bg-amber-200" />)}</div>
      </div>
    </article>
  );
}
