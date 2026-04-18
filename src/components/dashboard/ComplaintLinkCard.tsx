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
    toast({ title: "ডাউনলোড হচ্ছে..." });
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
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
              <div className="grid grid-cols-2 gap-2 w-full">
                <Button variant="outline" onClick={downloadQR}>
                  <Download className="h-4 w-4 mr-1" /> QR ডাউনলোড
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
        </>
      )}
    </div>
  );
};

export default ComplaintLinkCard;
