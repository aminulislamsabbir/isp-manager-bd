const cards = [
  {
    icon: "💸",
    title: "কালেক্টর টাকা নিচ্ছে, কিন্তু সিস্টেমে Paid করছে না?",
    desc: "প্রতি মাসে হাজার হাজার টাকার বিল হারাচ্ছেন — কোনো প্রমাণ নেই।",
  },
  {
    icon: "📊",
    title: "মাস শেষে হিসাব মিলছে না?",
    desc: "Excel, খাতা, মোবাইল — সব জায়গায় আলাদা হিসাব। মেলানো অসম্ভব।",
  },
  {
    icon: "📞",
    title: "গ্রাহক বারবার ফোন করছে, কিন্তু Tracking নেই?",
    desc: "একই Complaint বারবার আসছে — কে দেখছে, কে সমাধান করল কেউ জানে না।",
  },
  {
    icon: "💬",
    title: "WhatsApp-এ সব Complaint হারিয়ে যাচ্ছে?",
    desc: "১০টা গ্রুপ, ৫০টা Message — গুরুত্বপূর্ণ Complaint চাপা পড়ে যাচ্ছে।",
  },
];

const Problem = () => {
  return (
    <section id="problem" className="bg-navy-deep text-white py-20 md:py-24">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto reveal">
          <span className="inline-flex items-center gap-2 rounded-full bg-danger/15 text-danger px-3 py-1 text-xs font-semibold">
            😤 সমস্যা
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold leading-tight">
            আপনার ISP ব্যবসায় কি এই সমস্যাগুলো আছে?
          </h2>
          <p className="mt-3 text-white/65 text-sm md:text-base">
            বাংলাদেশের ৮০%+ ISP মালিক প্রতিদিন এই সমস্যায় ভুগছেন।
          </p>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 gap-4 md:gap-5">
          {cards.map((c) => (
            <div
              key={c.title}
              className="reveal group rounded-2xl bg-white/5 border border-white/10 p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.07] hover:border-danger/40"
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl">{c.icon}</span>
                <div>
                  <h3 className="text-lg font-semibold">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-white/65 leading-relaxed">{c.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="reveal mt-10 rounded-xl bg-danger/10 border border-danger/30 p-4 md:p-5 text-center">
          <p className="text-sm md:text-base">
            <span className="text-danger font-semibold">এই সমস্যাগুলো আপনার ব্যবসার আয় কমাচ্ছে</span>
            {" "}— প্রতি মাসে ১০–২০% রাজস্ব হারিয়ে যাচ্ছে অযথা।
          </p>
        </div>
      </div>
    </section>
  );
};

export default Problem;
