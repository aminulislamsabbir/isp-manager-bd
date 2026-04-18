import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const tags = [
  "⏰ সীমিত স্লট",
  "🏆 Early Priority Support",
  "💳 Card লাগবে না",
  "🔓 যেকোনো সময় বাতিল",
];

const FinalCTA = () => {
  return (
    <section className="bg-cta-radial text-white py-20 md:py-28">
      <div className="container text-center max-w-3xl mx-auto reveal">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
          আজই আপনার ISP-কে <span className="text-gold">সম্পূর্ণ নিয়ন্ত্রণে</span> আনুন
        </h2>
        <p className="mt-4 text-white/75 text-base md:text-lg">
          ১০+ ISP ইতিমধ্যে ব্যবহার করছে। আপনি এখনই শুরু করুন — ১৪ দিন সম্পূর্ণ ফ্রি।
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            asChild
            size="lg"
            className="bg-gold text-navy hover:bg-gold/90 font-semibold text-base h-12 px-7"
          >
            <Link to="/signup">১৪ দিন ফ্রি শুরু করুন</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white text-base h-12 px-7"
          >
            <Link to="/login">লগইন করুন</Link>
          </Button>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs text-white/85"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
