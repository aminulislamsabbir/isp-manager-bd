const Footer = () => {
  return (
    <footer className="bg-[hsl(222_47%_7%)] text-white/70">
      <div className="container py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <a href="#top" className="flex items-center gap-2 text-white font-bold text-lg">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gold text-navy font-num font-bold">
                IM
              </span>
              <span>
                ISP <span className="text-gold">Manager</span> BD
              </span>
            </a>
            <p className="mt-3 text-sm max-w-sm">
              বাংলাদেশের ISP-দের জন্য তৈরি SMS-verified বিলিং ও Complaint
              ম্যানেজমেন্ট সফটওয়্যার।
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <a href="#problem" className="hover:text-gold transition-colors">সমস্যা</a>
            <a href="#solution" className="hover:text-gold transition-colors">সমাধান</a>
            <a href="#how" className="hover:text-gold transition-colors">কীভাবে</a>
            <a href="#pricing" className="hover:text-gold transition-colors">মূল্য</a>
          </nav>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-between items-center text-xs">
          <p>
            <span className="font-num">© {new Date().getFullYear()}</span> ISP Manager BD. সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p>বাংলাদেশে তৈরি 🇧🇩</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
