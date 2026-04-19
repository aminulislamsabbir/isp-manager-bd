import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import QRCode from "qrcode";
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
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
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

  // Pre-generate QR as a data URL whenever the link changes
  useEffect(() => {
    if (!link) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(link, {
      width: 600,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#0B2545", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [link]);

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
    if (!posterRef.current || !savedSlug || !qrDataUrl) {
      toast({ title: "QR এখনো তৈরি হচ্ছে", description: "একটু পরে আবার চেষ্টা করুন", variant: "destructive" });
      return;
    }

    setDownloading(true);
    toast({ title: "পোস্টার তৈরি হচ্ছে..." });

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));

      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        windowWidth: 794,
        windowHeight: 1123,
        logging: false,
      });

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${savedSlug}-poster.png`;
      a.click();

      toast({ title: "✅ ডাউনলোড সম্পন্ন!" });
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
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brandblue/15 text-brandblue">
          <Link2 className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-bold text-navy">অভিযোগ করার লিংক</h3>
          <p className="text-xs text-muted-foreground">গ্রাহকদের এই লিংক বা QR code দিন</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="bn" className="text-xs text-muted-foreground">
            ব্যবসার নাম
          </Label>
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
          <Label htmlFor="sl" className="text-xs text-muted-foreground">
            Slug (URL)
          </Label>
          <Input
            id="sl"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            maxLength={40}
            placeholder="যেমন: sabbirnet"
            className="mt-1 font-num"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">শুধু ছোট হাতের অক্ষর ও সংখ্যা</p>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full bg-navy text-white hover:bg-navy/90">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : savedSlug ? "আপডেট করুন" : "তৈরি করুন"}
        </Button>
      </div>

      {savedSlug && (
        <>
          <div className="my-5 border-t border-border" />

          <div className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">শেয়ারযোগ্য লিংক</Label>
              <div className="mt-1 flex gap-2">
                <Input value={link} readOnly className="bg-secondary/40 font-num text-xs" />
                <Button size="icon" variant="outline" onClick={copyLink} title="কপি">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" onClick={shareWhatsApp} title="শেয়ার">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="rounded-lg border border-border bg-white p-3">
                <QRCodeCanvas value={link} size={160} />
              </div>

              <div className="w-full">
                <Label htmlFor="hl" className="text-xs text-muted-foreground">
                  হেল্পলাইন নম্বর (পোস্টারে দেখাবে — ঐচ্ছিক)
                </Label>
                <Input
                  id="hl"
                  value={helpline}
                  onChange={(e) => setHelpline(e.target.value)}
                  placeholder="যেমন: 01XXXXXXXXX"
                  className="mt-1 font-num"
                />
              </div>

              <div className="grid w-full grid-cols-2 gap-2">
                <Button variant="outline" onClick={downloadPoster} disabled={downloading || !qrDataUrl}>
                  {downloading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Download className="mr-1 h-4 w-4" />}
                  QR ডাউনলোড
                </Button>
                <Button onClick={copyLink} className="bg-navy text-white hover:bg-navy/90">
                  <Copy className="mr-1 h-4 w-4" /> লিংক কপি
                </Button>
              </div>
            </div>

            <div className="rounded-lg bg-secondary/60 p-3 text-xs leading-relaxed text-muted-foreground">
              💡 গ্রাহক এই QR scan করলে সরাসরি অভিযোগ ফর্মে যাবে। কোনো লগইন বা SMS লাগবে না।
            </div>
          </div>

          {/* Hidden A4 poster for html2canvas — simple plain HTML + <img> QR */}
          <div style={{ position: "fixed", left: "-10000px", top: 0, pointerEvents: "none" }} aria-hidden>
            <div
              ref={posterRef}
              style={{
                width: "794px",
                height: "1123px",
                background: "#ffffff",
                fontFamily: "'Hind Siliguri', sans-serif",
                color: "#0B2545",
                position: "relative",
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              {/* Top banner */}
              <div
                style={{
                  height: "110px",
                  background: "#0B2545",
                  color: "#ffffff",
                  textAlign: "center",
                  padding: "22px 20px 0",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ fontSize: "32px", fontWeight: 800, lineHeight: 1.15, color: "#ffffff" }}>
                  {businessName} Internet
                </div>
                <div style={{ marginTop: "8px", fontSize: "16px", fontWeight: 600, color: "#F39C12" }}>
                  আপনার বিশ্বস্ত ইন্টারনেট
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: "44px 40px 0", textAlign: "center", boxSizing: "border-box" }}>
                <div style={{ fontSize: "32px", fontWeight: 800, lineHeight: 1.2, color: "#0B2545" }}>
                  ইন্টারনেট সমস্যা?
                </div>
                <div style={{ marginTop: "8px", fontSize: "18px", color: "#64748b" }}>
                  এখানে জানান — ২৪ ঘণ্টা
                </div>
                <div style={{ width: "80px", height: "3px", margin: "14px auto 0", borderRadius: "2px", background: "#F39C12" }} />

                {/* QR as plain <img> — html2canvas captures this reliably */}
                <div style={{ margin: "32px 0 20px", textAlign: "center" }}>
                  <div
                    style={{
                      display: "inline-block",
                      padding: "12px",
                      border: "8px solid #0B2545",
                      borderRadius: "12px",
                      background: "#ffffff",
                      boxSizing: "border-box",
                    }}
                  >
                    {qrDataUrl && (
                      <img
                        src={qrDataUrl}
                        alt="QR"
                        width={280}
                        height={280}
                        style={{ display: "block", width: "280px", height: "280px" }}
                      />
                    )}
                  </div>
                </div>

                <div style={{ fontSize: "18px", fontWeight: 700, color: "#0B2545", marginBottom: "6px" }}>
                  মোবাইলে QR Scan করুন
                </div>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>অথবা লিংকে যান:</div>
                <div
                  style={{
                    wordBreak: "break-all",
                    fontFamily: "Sora, sans-serif",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#2E86C1",
                    marginBottom: "26px",
                  }}
                >
                  {link.replace(/^https?:\/\//, "")}
                </div>

                <div style={{ width: "60%", height: "1px", margin: "0 auto 20px", background: "#E2E8F0" }} />

                <div style={{ fontSize: "17px", fontWeight: 700, color: "#0B2545", marginBottom: "12px" }}>
                  কীভাবে অভিযোগ করবেন:
                </div>
                <div style={{ display: "inline-block", textAlign: "left", fontSize: "15px", lineHeight: 2, color: "#1e293b" }}>
                  <div>১। QR scan করুন</div>
                  <div>২। সমস্যার ধরন বেছে নিন</div>
                  <div>৩। নাম ও ফোন নম্বর দিন</div>
                  <div>৪। Submit করুন</div>
                </div>

                {helpline.trim() && (
                  <div style={{ marginTop: "22px", fontSize: "17px", fontWeight: 700, color: "#0B2545" }}>
                    হেল্পলাইন: <span style={{ fontFamily: "Sora, sans-serif" }}>{helpline}</span>
                  </div>
                )}
              </div>

              {/* Bottom strip — explicit two columns */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: "64px",
                  background: "#F39C12",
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
                  <div style={{ marginTop: "2px", fontSize: "16px", fontWeight: 800, color: "#0B2545" }}>ISP Manager BD</div>
                </div>
                <div
                  style={{
                    position: "absolute",
                    right: "32px",
                    top: "22px",
                    width: "260px",
                    textAlign: "right",
                    fontFamily: "Sora, sans-serif",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#0B2545",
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
