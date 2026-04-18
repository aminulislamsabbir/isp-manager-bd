const features = [
  { icon: "🛡️", title: "Anti-Theft বিলিং", desc: "Collector টাকা নিলে গ্রাহকের মোবাইলে সাথে সাথে SMS যাবে।" },
  { icon: "📈", title: "Real-time Collection Tracking", desc: "প্রতিদিনের Collection, বাকি — Live ড্যাশবোর্ডে।" },
  { icon: "🎫", title: "Smart Complaint ম্যানেজমেন্ট", desc: "Ticket তৈরি, assign, এবং resolution — সব ট্র্যাক করুন।" },
  { icon: "👥", title: "Customer Management Dashboard", desc: "সব গ্রাহকের তথ্য, প্যাকেজ, পেমেন্ট হিস্ট্রি এক জায়গায়।" },
  { icon: "📋", title: "Daily & Monthly Income Report", desc: "এক ক্লিকে PDF/Excel রিপোর্ট ডাউনলোড করুন।" },
];

const steps = [
  { n: 1, t: "Collector বিল নিল" },
  { n: 2, t: "সিস্টেমে Paid mark করল" },
  { n: 3, t: "গ্রাহকের নাম্বারে SMS গেল" },
  { n: 4, t: "মালিকের ড্যাশবোর্ডে আপডেট" },
];

const Solution = () => {
  return (
    <section id="solution" className="bg-secondary/40 py-20 md:py-24">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto reveal">
          <span className="inline-flex items-center gap-2 rounded-full bg-success/15 text-success px-3 py-1 text-xs font-semibold">
            ✅ সমাধান
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-navy">
            ISP Manager BD — আপনার সম্পূর্ণ ব্যবসা <span className="text-brandblue">এক সফটওয়্যারে</span>
          </h2>
        </div>

        <div className="mt-12 grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* Features */}
          <div className="space-y-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="reveal group flex items-start gap-4 rounded-xl bg-white border border-border p-4 md:p-5 transition-all hover:translate-x-1 hover:border-brandblue hover:shadow-md"
              >
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <h3 className="font-semibold text-navy">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* SMS Flow */}
          <div className="reveal rounded-2xl bg-navy text-white p-6 md:p-8 lg:sticky lg:top-24">
            <h3 className="text-lg md:text-xl font-semibold">SMS Flow — কীভাবে কাজ করে</h3>
            <p className="text-sm text-white/65 mt-1">প্রতিটি লেনদেন verified ও tracked।</p>

            <ol className="mt-6 space-y-3">
              {steps.map((s) => (
                <li key={s.n} className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold text-navy font-num font-bold text-sm shrink-0">
                    {s.n}
                  </span>
                  <span className="text-sm md:text-base text-white/90">{s.t}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-xl bg-success/15 border border-success/40 p-4">
              <div className="text-[11px] uppercase tracking-wide text-success font-semibold">
                SMS Preview
              </div>
              <p className="mt-1 text-sm leading-relaxed">
                প্রিয় গ্রাহক, আপনার <span className="font-num">৳500</span> বিল গ্রহণ করা
                হয়েছে। ধন্যবাদ। — <span className="font-num">ISP Manager BD</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Solution;
