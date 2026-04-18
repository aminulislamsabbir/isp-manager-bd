import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, Share2, Loader2, MessageCircle } from "lucide-react";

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
  const [slug, setSlug] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);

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

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${savedSlug}-complaint-qr.png`;
    a.click();
  };

  if (loading) {
    return (
      <Card className="bg-card text-card-foreground">
        <CardContent className="py-8 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-gold" />
          গ্রাহকের অভিযোগ লিঙ্ক
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="bn">ব্যবসার নাম</Label>
            <Input
              id="bn"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              maxLength={80}
              placeholder="যেমন: Dhaka Net"
            />
          </div>
          <div>
            <Label htmlFor="sl">Slug (URL)</Label>
            <Input
              id="sl"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              maxLength={40}
              placeholder="dhaka-net"
            />
          </div>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : savedSlug ? "আপডেট করুন" : "তৈরি করুন"}
        </Button>

        {savedSlug && (
          <div className="pt-4 border-t space-y-4">
            <div>
              <Label>Shareable Link</Label>
              <div className="flex gap-2 mt-1">
                <Input value={link} readOnly className="font-num text-xs" />
                <Button size="icon" variant="outline" onClick={copyLink}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" onClick={shareWhatsApp}>
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div ref={qrRef} className="bg-white p-3 rounded">
                <QRCodeCanvas value={link} size={160} />
              </div>
              <Button variant="outline" size="sm" onClick={downloadQR}>
                <Download className="h-4 w-4 mr-1" /> QR ডাউনলোড
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                বিল/স্টিকারে লাগান — গ্রাহক scan করেই অভিযোগ জানাবে
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ComplaintLinkCard;
