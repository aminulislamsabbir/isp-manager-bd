import { Card } from "@/components/ui/card";
import { toBn } from "@/lib/bangla";

interface Props {
  totalIsps: number;
  totalComplaints: number;
  todayComplaints: number;
  loading?: boolean;
}

const StatsCards = ({ totalIsps, totalComplaints, todayComplaints, loading }: Props) => {
  const cards = [
    { icon: "🏢", label: "মোট ISP", value: totalIsps, accent: "bg-navy text-white" },
    { icon: "🎫", label: "মোট অভিযোগ", value: totalComplaints, accent: "bg-brandblue text-white" },
    { icon: "📋", label: "আজকের নতুন অভিযোগ", value: todayComplaints, accent: "bg-gold text-navy" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <Card key={c.label} className="p-5 rounded-[14px] border-0 shadow-sm">
          <div className={`inline-flex items-center justify-center h-10 w-10 rounded-lg text-xl mb-3 ${c.accent}`}>
            {c.icon}
          </div>
          <div className="text-xs text-muted-foreground mb-1">{c.label}</div>
          <div className="text-3xl font-bold text-navy font-num">
            {loading ? "—" : toBn(c.value)}
          </div>
        </Card>
      ))}
      <Card className="p-5 rounded-[14px] border-0 shadow-sm opacity-70">
        <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-xl mb-3 bg-muted text-muted-foreground">
          💰
        </div>
        <div className="text-xs text-muted-foreground mb-1">MRR</div>
        <div className="text-lg font-semibold text-muted-foreground">শীঘ্রই</div>
      </Card>
    </div>
  );
};

export default StatsCards;
