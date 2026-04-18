const stats = [
  { v: "১০+", l: "ISP" },
  { v: "100%", l: "Accurate" },
  { v: "০", l: "চুরি" },
  { v: "৫০০+", l: "Complaints Resolved" },
];

const testimonials = [
  {
    name: "মো. কামরুল ইসলাম",
    isp: "Net Bangla — ঢাকা",
    quote:
      "আগে প্রতি মাসে ১৫,০০০ টাকা মিসিং থাকত। এখন SMS verification এর কারণে এক টাকাও মিসিং নেই।",
    initials: "কই",
  },
  {
    name: "শাহরিয়ার আহমেদ",
    isp: "Speed Link ISP — চট্টগ্রাম",
    quote:
      "Complaint আর হারায় না। গ্রাহকরা খুশি, কারণ সবকিছু Track হয় এবং ২৪ ঘণ্টায় সমাধান হয়।",
    initials: "শআ",
  },
  {
    name: "রুবেল হোসেন",
    isp: "Smart Net — সিলেট",
    quote:
      "১০ মিনিটে সেটআপ করেছি। বাংলায় ব্যবহার করতে পারি — আমার কালেক্টরও সহজে ব্যবহার করতে পারে।",
    initials: "রহ",
  },
];

const Stars = () => (
  <div className="flex gap-0.5 text-gold">
    {Array.from({ length: 5 }).map((_, i) => (
      <span key={i}>★</span>
    ))}
  </div>
);

const SocialProof = () => {
  return (
    <section className="bg-navy text-white py-20 md:py-24">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 reveal">
          {stats.map((s) => (
            <div
              key={s.l}
              className="glass-dark rounded-xl p-5 text-center"
            >
              <div className="text-3xl md:text-4xl font-num font-bold text-gold">{s.v}</div>
              <div className="mt-1 text-xs md:text-sm text-white/70">{s.l}</div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center max-w-2xl mx-auto reveal">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">
            ISP মালিকরা কী বলছেন
          </h2>
          <p className="mt-3 text-white/65 text-sm md:text-base">
            বাংলাদেশের বিভিন্ন প্রান্তের ISP-রা আজই ব্যবহার করছেন।
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="reveal glass-dark rounded-2xl p-6 flex flex-col"
            >
              <Stars />
              <p className="mt-3 text-sm md:text-[15px] text-white/85 leading-relaxed flex-1">
                "{t.quote}"
              </p>
              <div className="mt-5 flex items-center gap-3 pt-4 border-t border-white/10">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold text-navy font-bold text-sm">
                  {t.initials}
                </span>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-white/60">{t.isp}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3 reveal">
          {[
            "🔒 SSL Secured",
            "📱 SMS-Verified",
            "🇧🇩 Made in Bangladesh",
            "⚡ 99% Uptime",
          ].map((b) => (
            <span
              key={b}
              className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/80"
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;
