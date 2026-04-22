import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User as UserIcon, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/lib/api";

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, hasProfile, loading: authLoading, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    ispName: "",
  });

  useEffect(() => {
    document.title = "প্রোফাইল তৈরি — ISP Manager BD";

    // If not authenticated, redirect to login
    if (!authLoading && !user) {
      navigate("/login", { replace: true });
    }

    // If already has profile, redirect to dashboard
    if (!authLoading && user && hasProfile) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, hasProfile, authLoading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      toast({ title: "ত্রুটি", description: "আপনার নাম দিন (কমপক্ষে ২ অক্ষর)", variant: "destructive" });
      return;
    }
    if (!form.ispName.trim() || form.ispName.trim().length < 2) {
      toast({ title: "ত্রুটি", description: "ISP/কোম্পানির নাম দিন", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        fullName: form.fullName.trim(),
        ispName: form.ispName.trim(),
      });
      await refreshProfile();
      toast({ title: "সফল!", description: "আপনার প্রোফাইল তৈরি হয়েছে।" });
      navigate("/dashboard", { replace: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "প্রোফাইল তৈরি করা যায়নি";
      toast({ title: "ত্রুটি", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-navy text-white flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md bg-card text-card-foreground">
        <CardHeader>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground mb-2">← হোমে ফিরুন</Link>
          <CardTitle className="text-2xl">
            প্রোফাইল <span className="text-gold">তৈরি করুন</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">আপনার তথ্য দিন — শুধু একবারই দিতে হবে</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">পূর্ণ নাম</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="fullName"
                  placeholder="আপনার নাম"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ispName">ISP / কোম্পানির নাম</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="ispName"
                  placeholder="আপনার ISP-র নাম"
                  value={form.ispName}
                  onChange={(e) => setForm({ ...form, ispName: e.target.value })}
                  required
                  className="pl-10"
                />
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold">
              {loading ? "অপেক্ষা করুন..." : "প্রোফাইল তৈরি করুন"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            অ্যাকাউন্ট আছে?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">লগইন করুন</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
};

export default Signup;
