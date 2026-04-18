const items = [
  { icon: "🔒", label: "নিরাপদ সিস্টেম" },
  { icon: "📱", label: "SMS-verified বিলিং" },
  { icon: "🏢", label: "ISP + Cable TV" },
  { icon: "🇧🇩", label: "বাংলাদেশে বানানো" },
  { icon: "⚡", label: "১৪ দিন ফ্রি Trial" },
];

const TrustBar = () => {
  return (
    <section className="bg-secondary/70 border-y border-border">
      <div className="container py-5">
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {items.map((it) => (
            <li
              key={it.label}
              className="flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground text-center"
            >
              <span className="text-base">{it.icon}</span>
              <span>{it.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TrustBar;
