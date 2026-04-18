import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import DashboardMock from "./DashboardMock";

const Hero = () => {
  return (
    <section id="top" className="relative bg-hero-radial text-white pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden">
      <div className="container grid lg:grid-cols-2 gap-12 lg:gap-10 items-center">
        {/* Left */}
        <div className="reveal">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs md:text-sm">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-success animate-pulse-dot" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            বাংলাদেশের ISP-দের জন্য তৈরি
          </span>

          <h1 className="mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.15]">
            আপনার ISP-তে বিলের{" "}
            <span className="text-gold">চুরি বন্ধ</span> করুন।
            <br className="hidden md:block" /> সব Complaint{" "}
            <span className="text-gold">এক জায়গায়</span>।
          </h1>

          <p className="mt-5 text-base md:text-lg text-white/75 max-w-xl leading-relaxed">
            কালেক্টর টাকা নিলে গ্রাহকের মোবাইলে সাথে সাথে SMS যাবে। প্রতিদিনের
            Collection, বাকি, Complaint — সব এক ড্যাশবোর্ডে। আর কোনো হিসাব
            মিলবে না — এমন দিন শেষ।
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Button
              asChild
              size="lg"
              className="bg-gold text-navy hover:bg-gold/90 font-semibold text-base h-12 px-6"
            >
              <Link to="/signup">১৪ দিন ফ্রি শুরু করুন</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white text-base h-12 px-6"
            >
              <a href="#how">কীভাবে কাজ করে দেখুন</a>
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-4 text-xs text-white/60">
            <span>✓ Card লাগবে না</span>
            <span>✓ ২ মিনিটে সেটআপ</span>
            <span className="hidden sm:inline">✓ বাংলায় সাপোর্ট</span>
          </div>
        </div>

        {/* Right */}
        <div className="reveal lg:pl-6">
          <DashboardMock />
        </div>
      </div>
    </section>
  );
};

export default Hero;
