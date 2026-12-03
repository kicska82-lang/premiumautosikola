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
    <article className="relative isolate mx-auto min-h-[500px] w-full max-w-3xl overflow-hidden rounded-[28px] border border-amber-300/70 bg-[#111c34] p-7 text-white shadow-2xl sm:min-h-[540px] sm:p-12 print:min-h-[0] print:max-w-none print:rounded-none print:p-10 print:shadow-none print:[print-color-adjust:exact]">
      <Image
        src="/images/nyiregyhaza-premium-hero.webp"
        alt=""
        fill
        priority
        sizes="(max-width: 768px) 100vw, 768px"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-[#081329]/90 via-[#101b34]/80 to-[#071124]/85 print:bg-[#0b1730]/75" />

      <svg aria-hidden="true" viewBox="0 0 160 170" className="absolute -right-1 top-0 z-10 w-24 drop-shadow-[0_8px_8px_rgba(0,0,0,.45)] sm:right-6 sm:top-4 sm:w-32">
        <path d="M72 71 38 151 71 138 88 164 101 82Z" fill="#a30d25" stroke="#ff7181" strokeWidth="4" />
        <path d="m91 72 38 75-36-8-13 25-11-89Z" fill="#c41230" stroke="#ff7181" strokeWidth="4" />
        <path d="M79 72C13 20 9 95 72 90c-8 39-66 16-47-10 11-15 33-14 54-3Z" fill="#dc1838" stroke="#ff8290" strokeWidth="5" />
        <path d="M82 72c66-52 70 23 7 18 8 39 66 16 47-10-11-15-33-14-54-3Z" fill="#bd102c" stroke="#ff8290" strokeWidth="5" />
        <path d="M57 76c0-18 45-19 46 0 1 20-45 19-46 0Z" fill="#ef2944" stroke="#ff9aa4" strokeWidth="4" />
      </svg>

      <div className="relative z-20 pr-16 sm:pr-20">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-amber-300 sm:text-xs">Prémium Autósiskola · Nyíregyháza</p>
        {sample ? (
          <p className="mt-3 inline-flex rounded-full border border-amber-200/50 bg-black/35 px-3 py-1 text-[10px] font-black uppercase tracking-[.16em] text-amber-100">Minta · nem váltható be</p>
        ) : (
          <p className={`mt-3 inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${expired ? "bg-rose-500/25 text-rose-100" : "bg-emerald-500/20 text-emerald-100"}`}>
            {expired ? "Lejárt utalvány" : "Aktív utalvány"}
          </p>
        )}

        <div className="mt-8 border-y border-dashed border-white/35 py-7 sm:mt-10 sm:py-9">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-slate-200">Ajándékutalvány</p>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-5xl">Egy új útra</h1>
          <p className="mt-4 text-base text-slate-100 sm:text-lg">Szeretettel <strong>{recipientName}</strong> részére</p>
          {giftMessage && <p className="mt-3 max-w-xl whitespace-pre-wrap text-sm leading-6 text-slate-100 sm:text-base">{giftMessage}</p>}
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-5 sm:mt-8">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-300 sm:text-xs">Érték</p><p className="mt-1 text-3xl font-black text-amber-300 sm:text-4xl">{amount} Ft</p></div>
          <div className="text-left sm:text-right"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-300 sm:text-xs">Egyedi azonosító</p><p className="mt-1 font-mono text-sm font-bold tracking-wider sm:text-lg">{voucherCode}</p></div>
        </div>

        <p className="mt-6 border-t border-white/20 pt-4 text-xs leading-5 text-slate-100 sm:mt-8 sm:pt-5 sm:text-sm sm:leading-6">
          <strong className="text-white">Kizárólag {recipientName} használhatja fel; az utalvány nem átruházható.</strong> Elméleti és gyakorlati képzés díjára, egy összegben váltható be. {invoiceIssuedAt && <>A számla kiállítása: <strong className="text-white">{formatGiftVoucherDate(invoiceIssuedAt)}</strong>. </>}Lejárat: <strong className="text-white">{formatGiftVoucherDate(validUntil)}</strong> (a számla kiállításától számított egy év).
        </p>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/15 pt-4 sm:mt-7">
          <div><p className="text-sm font-bold">Prémium Autósiskola</p><p className="mt-1 text-[10px] text-slate-200 sm:text-xs">info@premiumautosiskola.hu · +36 20 313 7137</p></div>
          <div className="flex h-10 shrink-0 items-end gap-[3px] opacity-90" aria-label="Azonosítót jelölő díszítő vonalkód" aria-hidden="true">{[2,1,3,1,1,4,2,1,3,2,1,2,4,1,1,3,2,1,4,1,2,3,1,1,3,2,4,1].map((width, i) => <i key={i} style={{ width }} className="h-10 bg-amber-200" />)}</div>
        </div>
      </div>
    </article>
  );
}
