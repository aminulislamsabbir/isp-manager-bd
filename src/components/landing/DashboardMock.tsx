const stats = [
  { label: "আজকের Collection", value: "৳18,500", tone: "text-success" },
  { label: "বাকি", value: "৳24,000", tone: "text-danger" },
  { label: "গ্রাহক", value: "248", tone: "text-brandblue" },
  { label: "Tickets", value: "5", tone: "text-gold" },
];

const rows = [
  { name: "রহিম মিয়া", bill: "৳500", collector: "করিম", status: "Paid" },
  { name: "সালমা বেগম", bill: "৳700", collector: "জসিম", status: "Unpaid" },
  { name: "আব্দুল্লাহ", bill: "৳500", collector: "করিম", status: "Paid" },
];

const DashboardMock = () => {
  return (
    <div className="relative animate-float">
      {/* Glow */}
      <div className="absolute -inset-6 bg-gold/10 blur-3xl rounded-full pointer-events-none" />

      <div className="relative rounded-2xl bg-white shadow-2xl border border-white/20 p-5 md:p-6">
        {/* Browser bar */}
        <div className="flex items-center gap-1.5 mb-4">
          <span className="h-2.5 w-2.5 rounded-full bg-danger/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-gold/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/80" />
          <span className="ml-3 text-[11px] text-muted-foreground font-num">
            ispmanager.bd/dashboard
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl bg-secondary/60 border border-border p-3"
            >
              <div className="text-[11px] text-muted-foreground">{s.label}</div>
              <div className={`text-xl md:text-2xl font-num font-bold ${s.tone}`}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="mt-4 rounded-xl border border-border overflow-hidden">
          <div className="grid grid-cols-[1.4fr_0.8fr_1fr_0.9fr] bg-secondary/70 px-3 py-2 text-[11px] font-semibold text-muted-foreground">
            <span>গ্রাহক</span>
            <span className="font-num">বিল</span>
            <span>কালেক্টর</span>
            <span className="text-right">স্ট্যাটাস</span>
          </div>
          {rows.map((r, i) => (
            <div
              key={i}
              className="grid grid-cols-[1.4fr_0.8fr_1fr_0.9fr] px-3 py-2.5 text-xs items-center border-t border-border"
            >
              <span className="text-foreground">{r.name}</span>
              <span className="font-num text-foreground">{r.bill}</span>
              <span className="text-muted-foreground">{r.collector}</span>
              <span className="text-right">
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    r.status === "Paid"
                      ? "bg-success/15 text-success"
                      : "bg-danger/15 text-danger"
                  }`}
                >
                  {r.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating SMS toast */}
      <div className="absolute -bottom-5 -right-3 sm:-right-6 max-w-[260px] animate-slide-in-right">
        <div className="rounded-xl bg-success text-white shadow-2xl p-3 pr-4 flex items-start gap-2">
          <span className="text-lg">✅</span>
          <div className="text-xs leading-snug">
            <div className="font-semibold">SMS Sent</div>
            <div className="opacity-90">
              <span className="font-num">রহিম মিয়া: ৳500</span> গ্রহণ হয়েছে
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardMock;
