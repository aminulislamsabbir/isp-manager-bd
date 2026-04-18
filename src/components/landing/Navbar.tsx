import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import InstallPWAButton from "@/components/InstallPWAButton";

const links = [
  { href: "#problem", label: "সমস্যা" },
  { href: "#solution", label: "সমাধান" },
  { href: "#how", label: "কীভাবে" },
  { href: "#pricing", label: "মূল্য" },
];

const Logo = () => (
  <a href="#top" className="flex items-center gap-2 text-white font-bold text-lg tracking-tight">
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gold text-navy font-num font-bold">
      IM
    </span>
    <span>
      ISP <span className="text-gold">Manager</span> BD
    </span>
  </a>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all ${
        scrolled
          ? "bg-navy/85 backdrop-blur-md border-b border-white/10"
          : "bg-navy/60 backdrop-blur"
      }`}
    >
      <nav className="container flex h-16 items-center justify-between">
        <Logo />

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-white/80 hover:text-gold transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <InstallPWAButton />
          <Link to="/login" className="text-sm text-white/80 hover:text-gold transition-colors">
            লগইন
          </Link>
          <Button
            asChild
            className="bg-gold text-navy hover:bg-gold/90 font-semibold"
          >
            <Link to="/signup">Free Trial</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white hover:bg-white/10"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-navy text-white border-white/10 w-72">
              <div className="mt-8 flex flex-col gap-2">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="px-3 py-3 rounded-md text-base text-white/90 hover:bg-white/10 hover:text-gold transition-colors"
                  >
                    {l.label}
                  </a>
                ))}
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="px-3 py-3 rounded-md text-base text-white/90 hover:bg-white/10 hover:text-gold transition-colors"
                >
                  লগইন
                </Link>
                <Button
                  asChild
                  className="mt-4 bg-gold text-navy hover:bg-gold/90 font-semibold"
                  onClick={() => setOpen(false)}
                >
                  <Link to="/signup">Free Trial</Link>
                </Button>
                <InstallPWAButton
                  className="mt-2 w-full"
                  onInstalled={() => setOpen(false)}
                />
              </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
