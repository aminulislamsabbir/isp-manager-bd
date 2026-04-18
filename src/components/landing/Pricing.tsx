import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { Link } from "react-router-dom";

type Plan = {
  name: string;
  price: string;
  desc: string;
  features: { ok: boolean; label: string }[];
  popular?: boolean;
  cta: string;
};

const plans: Plan[] = [
  {
    name: "STARTER",
    price: "৳999",
    desc: "নতুন ISP-দের জন্য সেরা শুরু",
    cta: "শুরু করুন",
    features: [
      { ok: true, label: "৫০০ গ্রাহক পর্যন্ত" },
      { ok: true, label: "২ Collector" },
      { ok: true, label: "Basic বিলিং + SMS" },
      { ok: true, label: "Daily Report" },
      { ok: false, label: "Online Payment" },
      { ok: false, label: "Customer Portal" },
      { ok: false, label: "White Label" },
    ],
  },
  {
    name: "PRO",
    price: "৳1,999",
    desc: "বাড়ন্ত ISP-দের সবচেয়ে জনপ্রিয় প্ল্যান",
    cta: "Pro নিন",
    popular: true,
    features: [
      { ok: true, label: "২,০০০ গ্রাহক পর্যন্ত" },
      { ok: true, label: "Unlimited Collector" },
      { ok: true, label: "Advanced বিলিং + SMS" },
      { ok: true, label: "Online Payment (bKash, Nagad)" },
      { ok: true, label: "Customer Portal" },
      { ok: true, label: "Monthly Report + Export" },
      { ok: false, label: "White Label" },
    ],
  },
  {
    name: "BUSINESS",
    price: "৳3,499",
    desc: "বড় ISP ও Cable অপারেটরদের জন্য",
    cta: "যোগাযোগ করুন",
    features: [
      { ok: true, label: "Unlimited গ্রাহক" },
      { ok: true, label: "Unlimited Collector" },
      { ok: true, label: "সব Pro features" },
      { ok: true, label: "White Label Branding" },
      { ok: true, label: "Priority Support 24/7" },
      { ok: true, label: "API Access" },
      { ok: true, label: "Dedicated Account Manager" },
    ],
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="bg-secondary/40 py-20 md:py-24">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto reveal">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 text-gold px-3 py-1 text-xs font-semibold">
            💎 মূল্য
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold text-navy">
            আপনার ব্যবসার জন্য সঠিক প্ল্যান বেছে নিন
          </h2>
          <p className="mt-3 text-muted-foreground text-sm md:text-base">
            সব প্ল্যানে ১৪ দিনের ফ্রি Trial — কোনো Card লাগবে না।
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6 lg:gap-5 items-stretch">
          {plans.map((p) => {
            const popular = !!p.popular;
            return (
              <div
                key={p.name}
                className={`reveal relative rounded-2xl bg-white border p-6 md:p-7 flex flex-col transition-all ${
                  popular
                    ? "border-brandblue shadow-2xl lg:scale-[1.04] z-10"
                    : "border-border hover:border-brandblue/50 hover:shadow-md"
                }`}
              >
                {popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold text-navy text-[11px] font-bold px-3 py-1 shadow">
                    ⭐ POPULAR
                  </span>
                )}

                <div className="text-xs font-semibold tracking-wider text-muted-foreground">
                  {p.name}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-num text-4xl md:text-5xl font-bold text-navy">
                    {p.price}
                  </span>
                  <span className="text-muted-foreground text-sm">/month</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>

                <ul className="mt-6 space-y-2.5 flex-1">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      {f.ok ? (
                        <Check className="h-4 w-4 mt-0.5 text-success shrink-0" />
                      ) : (
                        <X className="h-4 w-4 mt-0.5 text-muted-foreground/60 shrink-0" />
                      )}
                      <span className={f.ok ? "text-foreground" : "text-muted-foreground/70"}>
                        {f.label}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`mt-7 h-11 font-semibold ${
                    popular
                      ? "bg-gold text-navy hover:bg-gold/90"
                      : "bg-navy text-white hover:bg-navy/90"
                  }`}
                >
                  <Link to="/signup">{p.cta}</Link>
                </Button>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          ১৪ দিনের ফ্রি Trial — কোনো Card লাগবে না। যেকোনো সময় বাতিল করতে পারবেন।
        </p>
      </div>
    </section>
  );
};

export default Pricing;
