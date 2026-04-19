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
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* TOP BANNER */}
              <div
                style={{
                  height: "90px",
                  background: "#0B2545",
                  color: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 20px",
                }}
              >
                <div style={{ fontSize: "30px", fontWeight: 800, lineHeight: 1.1 }}>
                  ⚡ {businessName} Internet
                </div>
                <div style={{ fontSize: "14px", color: "#F39C12", marginTop: "4px", fontWeight: 600 }}>
                  আপনার বিশ্বস্ত ইন্টারনেট
                </div>
              </div>

              {/* CENTER SECTION */}
              <div
                style={{
                  flex: 1,
                  padding: "40px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <h1 style={{ fontSize: "28px", fontWeight: 800, margin: "8px 0 6px", color: "#0B2545" }}>
                  ইন্টারনেট সমস্যা?
                </h1>
                <p style={{ fontSize: "16px", color: "#64748b", margin: 0 }}>
                  এখানে জানান — ২৪ ঘণ্টা
                </p>

                {/* QR BOX */}
                <div
                  style={{
                    border: "8px solid #0B2545",
                    padding: "16px",
                    borderRadius: "12px",
                    background: "#ffffff",
                    margin: "28px 0",
                  }}
                >
                  <QRCodeCanvas value={link} size={240} />
                </div>

                <p style={{ fontSize: "16px", color: "#0B2545", fontWeight: 600, margin: "0 0 10px" }}>
                  📱 মোবাইলে QR Scan করুন
                </p>
                <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 4px" }}>
                  অথবা লিংকে যান:
                </p>
                <p style={{ fontSize: "13px", color: "#2E86C1", fontWeight: 700, margin: "0 0 24px", wordBreak: "break-all" }}>
                  {link.replace(/^https?:\/\//, "")}
                </p>

                <div style={{ width: "60%", height: "1px", background: "#E2E8F0", margin: "4px 0 20px" }} />

                <p style={{ fontSize: "15px", fontWeight: 700, color: "#0B2545", margin: "0 0 12px" }}>
                  কীভাবে অভিযোগ করবেন:
                </p>
                <div style={{ fontSize: "14px", lineHeight: 1.9, color: "#1e293b", textAlign: "left" }}>
                  <div>① QR scan করুন</div>
                  <div>② সমস্যার ধরন বেছে নিন</div>
                  <div>③ নাম ও ফোন নম্বর দিন</div>
                  <div>④ Submit করুন</div>
                </div>

                <p style={{ fontSize: "15px", fontWeight: 700, color: "#1A8A4A", marginTop: "20px" }}>
                  আমরা দ্রুত সমাধান করবো ✅
                </p>

                {helpline.trim() && (
                  <p style={{ fontSize: "15px", fontWeight: 700, color: "#0B2545", marginTop: "14px" }}>
                    📞 হেল্পলাইন:{" "}
                    <span style={{ fontFamily: "Sora, sans-serif" }}>{helpline}</span>
                  </p>
                )}
              </div>

              {/* BOTTOM STRIP */}
              <div
                style={{
                  height: "64px",
                  background: "#F39C12",
                  color: "#0B2545",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 32px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                  <span style={{ fontSize: "11px", fontWeight: 600 }}>Powered by</span>
                  <span style={{ fontSize: "15px", fontWeight: 800 }}>ISP Manager BD</span>
                </div>
                <div style={{ fontSize: "12px", fontWeight: 700 }}>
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
