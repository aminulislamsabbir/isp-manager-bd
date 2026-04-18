import { toBn } from "@/lib/bangla";

interface Props {
  total: number;
  today: number;
}

const StatusBanner = ({ total, today }: Props) => {
  return (
    <section
      className="rounded-2xl p-7 md:p-8 text-white relative overflow-hidden shadow-lg"
      style={{
        background:
          "linear-gradient(135deg, hsl(var(--navy)) 0%, hsl(var(--brand-blue)) 100%)",
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 bg-gold text-navy text-xs font-bold px-3 py-1 rounded-full">
            🚀 Phase 1 — চলছে
          </span>
          <h2 className="text-xl md:text-2xl font-bold leading-tight">
            অভিযোগ সিস্টেম চালু আছে
          </h2>
          <p className="text-sm text-white/75">
            গ্রাহকরা QR code বা link দিয়ে অভিযোগ জানাতে পারছে
          </p>
        </div>

        <div className="flex gap-3">
          <div className="bg-white text-navy rounded-xl px-5 py-3 min-w-[120px] text-center shadow-sm">
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
              মোট অভিযোগ
            </div>
            <div className="font-num text-3xl font-bold leading-tight mt-0.5">
              {toBn(total)}
            </div>
          </div>
          <div className="bg-gold text-navy rounded-xl px-5 py-3 min-w-[120px] text-center shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wide">
              আজকের নতুন
            </div>
            <div className="font-num text-3xl font-bold leading-tight mt-0.5">
              {toBn(today)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatusBanner;
