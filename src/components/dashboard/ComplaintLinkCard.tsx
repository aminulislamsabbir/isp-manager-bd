import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from "html2canvas";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, Share2, Loader2, Link2 } from "lucide-react";

interface Props {
  userId: string;
  defaultBusinessName?: string;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

const ComplaintLinkCard = ({ userId, defaultBusinessName }: Props) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [slug, setSlug] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [helpline, setHelpline] = useState("");
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase
      .from("isp_settings")
      .select("slug, business_name")
      .eq("owner_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setSlug(data.slug);
          setBusinessName(data.business_name);
          setSavedSlug(data.slug);
        } else if (defaultBusinessName) {
          setBusinessName(defaultBusinessName);
          setSlug(slugify(defaultBusinessName));
        }
        setLoading(false);
      });
  }, [userId, defaultBusinessName]);

  const getPublicOrigin = () => {
    const host = window.location.hostname;
    if (host.includes("lovableproject.com") || host.includes("id-preview") || host === "localhost") {
      return "https://isp-manager-bd.lovable.app";
    }
    return window.location.origin;
  };
  const link = savedSlug ? `${getPublicOrigin()}/c/${savedSlug}` : "";

  const handleSave = async () => {
    const cleanSlug = slugify(slug);
    if (cleanSlug.length < 3) {
      toast({ title: "Slug খুব ছোট", description: "কমপক্ষে ৩ অক্ষর", variant: "destructive" });
      return;
    }
    if (businessName.trim().length < 2) {
      toast({ title: "ব্যবসার নাম দিন", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("isp_settings").upsert(
      {
        owner_id: userId,
        slug: cleanSlug,
        business_name: businessName.trim(),
      },
      { onConflict: "owner_id" }
    );
    setSaving(false);
    if (error) {
      toast({
        title: "সংরক্ষণ ব্যর্থ",
        description: error.message.includes("duplicate") ? "এই slug ইতিমধ্যে ব্যবহার হয়েছে" : error.message,
        variant: "destructive",
      });
      return;
    }
    setSavedSlug(cleanSlug);
    toast({ title: "✅ সংরক্ষণ হয়েছে" });
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(link);
    toast({ title: "লিঙ্ক কপি হয়েছে" });
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(`${businessName} এর অভিযোগ জানান: ${link}`);
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const downloadPoster = async () => {
    if (!posterRef.current) return;
    setDownloading(true);
    toast({ title: "পোস্টার তৈরি হচ্ছে..." });
    try {
      // Ensure fonts are loaded and QR canvas is painted
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((r) => setTimeout(r, 150));
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        windowWidth: 794,
        windowHeight: 1123,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${savedSlug}-complaint-poster.png`;
      a.click();
      toast({ title: "✅ পোস্টার ডাউনলোড হয়েছে" });
    } catch (e: any) {
      toast({ title: "ডাউনলোড ব্যর্থ", description: e?.message, variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-5">
        <div className="h-10 w-10 rounded-full bg-brandblue/15 text-brandblue flex items-center justify-center">
          <Link2 className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-bold text-navy">অভিযোগ করার লিংক</h3>
          <p className="text-xs text-muted-foreground">গ্রাহকদের এই লিংক বা QR code দিন</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="bn" className="text-xs text-muted-foreground">ব্যবসার নাম</Label>
          <Input
            id="bn"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            maxLength={80}
            placeholder="যেমন: SabbirNet"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="sl" className="text-xs text-muted-foreground">Slug (URL)</Label>
          <Input
            id="sl"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            maxLength={40}
            placeholder="যেমন: sabbirnet"
            className="mt-1 font-num"
          />
          <p className="text-[11px] text-muted-foreground mt-1">শুধু ছোট হাতের অক্ষর ও সংখ্যা</p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-navy hover:bg-navy/90 text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : savedSlug ? "আপডেট করুন" : "তৈরি করুন"}
        </Button>
      </div>

      {savedSlug && (
        <>
          <div className="my-5 border-t border-border" />

          <div className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">শেয়ারযোগ্য লিংক</Label>
              <div className="flex gap-2 mt-1">
                <Input value={link} readOnly className="font-num text-xs bg-secondary/40" />
                <Button size="icon" variant="outline" onClick={copyLink} title="কপি">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" onClick={shareWhatsApp} title="শেয়ার">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 pt-2">
              <div ref={qrRef} className="bg-white p-3 rounded-lg border border-border">
                <QRCodeCanvas value={link} size={160} />
              </div>
              <div className="w-full">
                <Label htmlFor="hl" className="text-xs text-muted-foreground">হেল্পলাইন নম্বর (পোস্টারে দেখাবে — ঐচ্ছিক)</Label>
                <Input
                  id="hl"
                  value={helpline}
                  onChange={(e) => setHelpline(e.target.value)}
                  placeholder="যেমন: 01XXXXXXXXX"
                  className="mt-1 font-num"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 w-full">
                <Button variant="outline" onClick={downloadPoster} disabled={downloading}>
                  {downloading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Download className="h-4 w-4 mr-1" />}
                  পোস্টার ডাউনলোড
                </Button>
                <Button onClick={copyLink} className="bg-navy hover:bg-navy/90 text-white">
                  <Copy className="h-4 w-4 mr-1" /> লিংক কপি
                </Button>
              </div>
            </div>

            <div className="bg-secondary/60 rounded-lg p-3 text-xs text-muted-foreground leading-relaxed">
              💡 গ্রাহক এই QR scan করলে সরাসরি অভিযোগ ফর্মে যাবে। কোনো লগইন বা SMS লাগবে না।
            </div>
          </div>

          {/* Hidden A4 poster for download */}
          <div style={{ position: "absolute", left: "-9999px", top: 0 }} aria-hidden>
            <div
              id="poster-content"
              ref={posterRef}
              style={{
                width: "794px",
                height: "1123px",
                background: "#ffffff",
                fontFamily: "'Hind Siliguri', sans-serif",
                color: "#0B2545",
                display: "block",
                position: "relative",
                boxSizing: "border-box",
              }}
            >
              {/* TOP BANNER */}
              <div
                style={{
                  height: "104px",
                  background: "#0B2545",
                  color: "#ffffff",
                  display: "block",
                  textAlign: "center",
                  padding: "18px 20px 0",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ fontSize: "30px", fontWeight: 800, lineHeight: 1.15, color: "#ffffff" }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="#F39C12" style={{ display: "inline-block", verticalAlign: "-4px", marginRight: "6px" }}>
                    <path d="M13 2L4.5 13h6L9 22l8.5-11h-6L13 2z" />
                  </svg>
                  {businessName} Internet
                </div>
                <div style={{ fontSize: "15px", color: "#F39C12", marginTop: "8px", fontWeight: 600, display: "block" }}>
                  আপনার বিশ্বস্ত ইন্টারনেট
                </div>
              </div>

              {/* CENTER SECTION */}
              <div
                style={{
                  padding: "36px 40px 0",
                  display: "block",
                  textAlign: "center",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ fontSize: "30px", fontWeight: 800, color: "#0B2545", lineHeight: 1.2, marginBottom: "6px" }}>
                  ইন্টারনেট সমস্যা?
                </div>
                <div style={{ fontSize: "16px", color: "#64748b", marginBottom: "10px" }}>
                  এখানে জানান — ২৪ ঘণ্টা
                </div>
                <div style={{ width: "80px", height: "3px", background: "#F39C12", margin: "0 auto", borderRadius: "2px" }} />

                {/* QR BOX */}
                <div style={{ display: "block", textAlign: "center", margin: "26px 0 18px" }}>
                  <div
                    style={{
                      display: "inline-block",
                      border: "8px solid #0B2545",
                      padding: "16px",
                      borderRadius: "12px",
                      background: "#ffffff",
                    }}
                  >
                    <QRCodeCanvas value={link} size={240} />
                  </div>
                </div>

                <div style={{ fontSize: "16px", color: "#0B2545", fontWeight: 700, marginBottom: "8px" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B2545" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "-3px", marginRight: "6px" }}>
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                  </svg>
                  মোবাইলে QR Scan করুন
                </div>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>
                  অথবা লিংকে যান:
                </div>
                <div style={{ fontSize: "14px", color: "#2E86C1", fontWeight: 700, marginBottom: "22px", wordBreak: "break-all", fontFamily: "Sora, sans-serif" }}>
                  {link.replace(/^https?:\/\//, "")}
                </div>

                <div style={{ width: "60%", height: "1px", background: "#E2E8F0", margin: "0 auto 18px" }} />

                <div style={{ fontSize: "16px", fontWeight: 700, color: "#0B2545", marginBottom: "10px" }}>
                  কীভাবে অভিযোগ করবেন:
                </div>
                <div style={{ fontSize: "14px", lineHeight: 1.9, color: "#1e293b", display: "inline-block", textAlign: "left" }}>
                  <div>① QR scan করুন</div>
                  <div>② সমস্যার ধরন বেছে নিন</div>
                  <div>③ নাম ও ফোন নম্বর দিন</div>
                  <div>④ Submit করুন</div>
                </div>

                <div style={{ fontSize: "16px", fontWeight: 700, color: "#1A8A4A", marginTop: "18px" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1A8A4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "-3px", marginRight: "6px" }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  আমরা দ্রুত সমাধান করবো
                </div>

                {helpline.trim() && (
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#0B2545", marginTop: "14px" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0B2545" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }}>
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" />
                    </svg>
                    হেল্পলাইন:{" "}
                    <span style={{ fontFamily: "Sora, sans-serif" }}>{helpline}</span>
                  </div>
                )}
              </div>

              {/* BOTTOM STRIP — absolute positioned columns to guarantee layout */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: "64px",
                  background: "#F39C12",
                  color: "#0B2545",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "32px",
                    top: "12px",
                    width: "300px",
                    lineHeight: 1.2,
                  }}
                >
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#0B2545" }}>Powered by</div>
                  <div style={{ fontSize: "16px", fontWeight: 800, color: "#0B2545", marginTop: "2px" }}>ISP Manager BD</div>
                </div>
                <div
                  style={{
                    position: "absolute",
                    right: "32px",
                    top: "22px",
                    width: "260px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#0B2545",
                    textAlign: "right",
                    fontFamily: "Sora, sans-serif",
                  }}
                >
                  ispsolution.vercel.app
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ComplaintLinkCard;
