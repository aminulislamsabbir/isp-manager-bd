import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import QRCode from "qrcode";
import { ispApi } from "@/lib/api";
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

  useEffect(() => {
    ispApi.getSettings()
      .then((data) => {
        if (data) {
          setSlug(data.slug);
          setBusinessName(data.businessName);
          setSavedSlug(data.slug);
        } else if (defaultBusinessName) {
          setBusinessName(defaultBusinessName);
          setSlug(slugify(defaultBusinessName));
        }
        setLoading(false);
      })
      .catch(() => {
        if (defaultBusinessName) {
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
    try {
      await ispApi.upsertSettings({ slug: cleanSlug, businessName: businessName.trim() });
      setSavedSlug(cleanSlug);
      toast({ title: "✅ সংরক্ষণ হয়েছে" });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "সংরক্ষণ ব্যর্থ";
      toast({
        title: "সংরক্ষণ ব্যর্থ",
        description: message.includes("Slug") ? "এই slug ইতিমধ্যে ব্যবহার হয়েছে" : message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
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
    if (!savedSlug) return;
    setDownloading(true);
    toast({ title: "পোস্টার তৈরি হচ্ছে..." });

    try {
      // 1. Generate QR as data URL first
      const qrDataUrl = await QRCode.toDataURL(link, {
        width: 600,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark: "#0B2545", light: "#FFFFFF" },
      });

      // 2. Set up canvas
      const canvas = document.createElement("canvas");
      canvas.width = 794;
      canvas.height = 1123;
      const ctx = canvas.getContext("2d")!;

      if (document.fonts?.ready) await document.fonts.ready;

      const displayUrl = link.replace(/^https?:\/\//, "");

      // White background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 794, 1123);

      // Top navy banner
      ctx.fillStyle = "#0B2545";
      ctx.fillRect(0, 0, 794, 110);

      // Business name
      ctx.fillStyle = "#FFFFFF";
      ctx.font = 'bold 32px "Hind Siliguri", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(`${businessName} Internet`, 397, 58);

      // Tagline gold
      ctx.fillStyle = "#F39C12";
      ctx.font = '18px "Hind Siliguri", sans-serif';
      ctx.fillText("আপনার বিশ্বস্ত ইন্টারনেট সেবা", 397, 88);

      // Main heading
      ctx.fillStyle = "#0B2545";
      ctx.font = 'bold 42px "Hind Siliguri", sans-serif';
      ctx.fillText("ইন্টারনেট সমস্যা?", 397, 200);

      // Subheading
      ctx.fillStyle = "#64748B";
      ctx.font = '20px "Hind Siliguri", sans-serif';
      ctx.fillText("এখানে জানান — ২৪ ঘণ্টা", 397, 238);

      // Gold underline
      ctx.fillStyle = "#F39C12";
      ctx.fillRect(297, 252, 200, 3);

      // QR border box
      const qrBoxSize = 280;
      const qrBoxX = (794 - qrBoxSize - 32) / 2;
      const qrBoxY = 285;
      ctx.strokeStyle = "#0B2545";
      ctx.lineWidth = 8;
      const r = 16;
      const x = qrBoxX, y = qrBoxY, w = qrBoxSize + 32, h = qrBoxSize + 32;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();

      // Draw QR image
      const qrImage = new Image();
      qrImage.src = qrDataUrl;
      await new Promise<void>((resolve, reject) => {
        qrImage.onload = () => resolve();
        qrImage.onerror = () => reject(new Error("QR load failed"));
      });
      ctx.drawImage(qrImage, qrBoxX + 16, qrBoxY + 16, qrBoxSize, qrBoxSize);

      // Scan text
      ctx.fillStyle = "#0B2545";
      ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
      ctx.fillText("মোবাইলে QR Scan করুন", 397, 655);

      ctx.fillStyle = "#64748B";
      ctx.font = '15px "Hind Siliguri", sans-serif';
      ctx.fillText("অথবা লিংকে যান:", 397, 682);

      ctx.fillStyle = "#2E86C1";
      ctx.font = '15px "Sora", sans-serif';
      ctx.fillText(displayUrl, 397, 706);

      // Divider
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(60, 728, 674, 1);

      // How to
      ctx.fillStyle = "#0B2545";
      ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
      ctx.fillText("কীভাবে অভিযোগ করবেন:", 397, 765);

      const steps = [
        "১। QR scan করুন",
        "২। সমস্যার ধরন বেছে নিন",
        "৩। নাম ও ফোন নম্বর দিন",
        "৪। Submit করুন",
      ];
      ctx.fillStyle = "#334155";
      ctx.font = '17px "Hind Siliguri", sans-serif';
      steps.forEach((step, i) => {
        ctx.fillText(step, 397, 800 + i * 36);
      });

      // Success message
      ctx.fillStyle = "#1A8A4A";
      ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
      ctx.fillText("আমরা দ্রুত সমাধান করবো ✅", 397, 960);

      // Helpline (optional)
      if (helpline.trim()) {
        ctx.fillStyle = "#0B2545";
        ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
        ctx.fillText(`হেল্পলাইন: ${helpline}`, 397, 1000);
      }

      // Bottom gold strip
      ctx.fillStyle = "#F39C12";
      ctx.fillRect(0, 1043, 794, 80);

      // Powered by left
      ctx.fillStyle = "#0B2545";
      ctx.textAlign = "left";
      ctx.font = '13px "Hind Siliguri", sans-serif';
      ctx.fillText("Powered by", 40, 1075);
      ctx.font = 'bold 18px "Sora", sans-serif';
      ctx.fillText("ISP Manager BD", 40, 1098);

      // Website right
      ctx.textAlign = "right";
      ctx.font = '15px "Sora", sans-serif';
      ctx.fillText("ispsolution.vercel.app", 754, 1090);

      // Download
      const a = document.createElement("a");
      a.download = `${savedSlug}-poster.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();

      toast({ title: "✅ ডাউনলোড সম্পন্ন!" });
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "ডাউনলোড ব্যর্থ";
      toast({ title: "ডাউনলোড ব্যর্থ", description: message, variant: "destructive" });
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
                <Button variant="outline" onClick={downloadPoster} disabled={downloading}>
                  {downloading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Download className="mr-1 h-4 w-4" />}
                  পোস্টার ডাউনলোড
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
        </>
      )}
    </div>
  );
};

export default ComplaintLinkCard;
