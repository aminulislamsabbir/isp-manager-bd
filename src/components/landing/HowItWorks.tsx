const steps = [
  { n: 1, icon: "👥", title: "গ্রাহক যোগ করুন", desc: "কয়েক ক্লিকে গ্রাহক, প্যাকেজ ও কালেক্টর সেটআপ করুন।" },
  { n: 2, icon: "💰", title: "Collector বিল নিলে SMS যাবে", desc: "টাকা গ্রহণের সাথে সাথে গ্রাহক ও মালিক — সবার কাছে নোটিফিকেশন।" },
  { n: 3, icon: "🎫", title: "Complaint এলে Track করুন", desc: "Ticket তৈরি, assign এবং resolution — সম্পূর্ণ স্বচ্ছভাবে।" },
];

const HowItWorks = () => {
  return (
    <section id="how" className="bg-background py-20 md:py-24">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto reveal">
          <span className="inline-flex items-center gap-2 rounded-full bg-brandblue/10 text-brandblue px-3 py-1 text-xs font-semibold">
            ⚙️ কীভাবে কাজ করে
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold text-navy">
            মাত্র <span className="text-brandblue">৩ ধাপে</span> শুরু করুন
          </h2>
          <p className="mt-3 text-muted-foreground text-sm md:text-base">
            প্রযুক্তি জানতে হবে না — যে কেউ ১০ মিনিটে চালু করতে পারবে।
          </p>
        </div>

        <div className="relative mt-14 grid md:grid-cols-3 gap-8 md:gap-6">
          {/* Connector line */}
          <div
            aria-hidden
            className="hidden md:block absolute top-9 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-brandblue/40 to-transparent"
          />
          {steps.map((s) => (
            <div key={s.n} className="reveal text-center px-2">
              <div className="relative mx-auto inline-flex">
                <span className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-navy text-white text-2xl shadow-lg">
                  {s.icon}
                </span>
                <span className="absolute -top-1 -right-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold text-navy font-num font-bold text-sm border-2 border-background">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-navy">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
