import { Lock } from "lucide-react";

const cards = [
  {
    icon: "💰",
    title: "Subscription Management",
    desc: "কে কোন Plan-এ আছে, payment status",
  },
  {
    icon: "📊",
    title: "Revenue Analytics",
    desc: "MRR, ARR, churn rate, growth chart",
  },
  {
    icon: "📢",
    title: "Announcements",
    desc: "সব ISP-কে একসাথে notification পাঠানো",
  },
];

const SuperAdminComingSoon = () => {
  return (
    <section>
      <h3 className="text-base font-bold text-navy mb-3">পরবর্তী ফিচারসমূহ</h3>
      <div className="grid md:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.title}
            className="relative rounded-xl border-2 border-dashed border-border bg-card/70 p-5 hover:bg-card transition-colors"
          >
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
              <Lock className="h-3 w-3" /> শীঘ্রই আসছে
            </span>
            <div className="text-5xl mb-3">{c.icon}</div>
            <h4 className="font-bold text-foreground mb-1">{c.title}</h4>
            <p className="text-[13px] text-muted-foreground leading-relaxed mb-3">{c.desc}</p>
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-gold/20 text-navy">
              Phase 4
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SuperAdminComingSoon;
