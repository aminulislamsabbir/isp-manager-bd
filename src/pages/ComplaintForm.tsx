import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Loader2 } from "lucide-react";

const categories = [
  "Internet নেই",
  "Slow speed",
  "Cable problem",
  "Bill সংক্রান্ত",
  "অন্যান্য",
];

const schema = z.object({
  customer_name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষর").max(80),
  phone: z.string().trim().min(10, "সঠিক মোবাইল নম্বর দিন").max(20),
  area_name: z.string().trim().min(2, "এলাকার নাম দিন").max(100),
  building_name: z.string().trim().max(150).optional().or(z.literal("")),
  category: z.string().min(1, "ক্যাটাগরি নির্বাচন করুন"),
  description: z.string().trim().min(5, "বিস্তারিত লিখুন").max(1000),
});

const ComplaintForm = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [isp, setIsp] = useState<{ owner_id: string; business_name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    area_name: "",
    building_name: "",
    category: "",
    description: "",
  });

  useEffect(() => {
    document.title = "অভিযোগ জমা দিন — ISP Manager BD";
    if (!slug) return;
    supabase
      .from("isp_settings")
      .select("owner_id, business_name")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data }) => {
        setIsp(data);
        setLoading(false);
      });
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isp) return;

    const result = schema.safeParse(form);
    if (!result.success) {
      toast({ title: "ত্রুটি", description: result.error.issues[0].message, variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      let image_url: string | null = null;
      if (imageFile) {
        if (imageFile.size > 5 * 1024 * 1024) {
          throw new Error("ছবির সাইজ ৫MB এর কম হতে হবে");
        }
        const ext = imageFile.name.split(".").pop();
        const path = `${isp.owner_id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("complaint-images")
          .upload(path, imageFile);
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("complaint-images").getPublicUrl(path);
        image_url = pub.publicUrl;
      }

      const { data, error } = await supabase
        .from("complaints")
        .insert({
          isp_owner_id: isp.owner_id,
          customer_name: form.customer_name.trim(),
          phone: form.phone.trim(),
          area_name: form.area_name.trim(),
          building_name: form.building_name.trim() || null,
          category: form.category,
          description: form.description.trim(),
          image_url,
          ticket_number: "",
        })
        .select("ticket_number")
        .single();

      if (error) throw error;
      setTicketNumber(data.ticket_number);
    } catch (err: any) {
      toast({ title: "জমা দেওয়া যায়নি", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isp) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>লিঙ্ক সঠিক নয়</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">এই complaint লিঙ্কটি খুঁজে পাওয়া যায়নি।</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (ticketNumber) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <CheckCircle2 className="h-14 w-14 text-success mx-auto" />
            <h1 className="text-2xl font-bold">ধন্যবাদ! 🙏</h1>
            <p className="text-muted-foreground">আপনার অভিযোগ জমা হয়েছে। আমরা শীঘ্রই যোগাযোগ করব।</p>
            <div className="bg-muted rounded-lg p-4">
              <p className="text-xs text-muted-foreground mb-1">টিকেট নম্বর</p>
              <p className="text-2xl font-bold font-num">#{ticketNumber}</p>
            </div>
            <p className="text-xs text-muted-foreground">এই নম্বরটি সংরক্ষণ করুন।</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-lg mx-auto">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold">{isp.business_name}</h1>
          <p className="text-sm text-muted-foreground mt-1">আপনার অভিযোগ জানান</p>
        </header>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">নাম *</Label>
                <Input
                  id="name"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  maxLength={80}
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">মোবাইল নম্বর *</Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  maxLength={20}
                  placeholder="01XXXXXXXXX"
                  required
                />
              </div>

              <div>
                <Label htmlFor="area">এলাকার নাম *</Label>
                <Input
                  id="area"
                  value={form.area_name}
                  onChange={(e) => setForm({ ...form, area_name: e.target.value })}
                  maxLength={100}
                  placeholder="যেমন: মিরপুর-১০, উত্তরা সেক্টর-৭"
                  required
                />
              </div>

              <div>
                <Label htmlFor="building">বিল্ডিং / বাড়ির নাম</Label>
                <Input
                  id="building"
                  value={form.building_name}
                  onChange={(e) => setForm({ ...form, building_name: e.target.value })}
                  maxLength={150}
                  placeholder="যেমন: রহমান ভিলা, ব্লক-C, ফ্ল্যাট-৩০২"
                />
              </div>

              <div>
                <Label htmlFor="category">সমস্যার ধরন *</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">বিস্তারিত *</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  maxLength={1000}
                  rows={4}
                  placeholder="আপনার সমস্যাটি বিস্তারিত লিখুন..."
                  required
                />
              </div>

              <div>
                <Label htmlFor="image">ছবি (optional)</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "অভিযোগ জমা দিন"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Powered by <Link to="/" className="underline">ISP Manager BD</Link>
        </p>
      </div>
    </main>
  );
};

export default ComplaintForm;
