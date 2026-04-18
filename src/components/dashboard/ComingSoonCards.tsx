import { Lock } from "lucide-react";

const cards = [
  {
    icon: "💰",
    title: "বিল কালেকশন ট্র্যাকিং",
    desc: "কালেক্টর টাকা নিলে SMS যাবে গ্রাহকের কাছে",
    phase: "Phase 2",
    phaseColor: "bg-brandblue/15 text-brandblue",
  },
  {
    icon: "👥",
    title: "গ্রাহক ব্যবস্থাপনা",
    desc: "সব গ্রাহকের তথ্য, বিল ও সংযোগ এক জায়গায়",
    phase: "Phase 2",
    phaseColor: "bg-brandblue/15 text-brandblue",
  },
  {
    icon: "📊",
    title: "রিপোর্ট ও বিশ্লেষণ",
    desc: "মাসিক আয়, বকেয়া ও collector performance",
    phase: "Phase 3",
    phaseColor: "bg-gold/20 text-navy",
  },
];

const ComingSoonCards = () => {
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
            <p className="text-[13px] text-muted-foreground leading-relaxed mb-3">
              {c.desc}
            </p>
            <span
              className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${c.phaseColor}`}
            >
              {c.phase}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ComingSoonCards;
