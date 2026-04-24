import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User as UserIcon, Building2, Phone, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { emailSignUp } from "@/lib/firebase";
import { authApi } from "@/lib/api";

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, hasProfile, loading: authLoading, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    ispName: "",
    phone: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    document.title = "অ্যাকাউন্ট তৈরি — ISP Manager BD";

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
    if (!form.phone || form.phone.length < 11) {
      toast({ title: "ত্রুটি", description: "সঠিক ফোন নম্বর দিন (১১ ডিজিট)", variant: "destructive" });
      return;
    }
    if (!form.email || !form.email.includes("@")) {
      toast({ title: "ত্রুটি", description: "সঠিক ইমেইল এড্রেস দিন", variant: "destructive" });
      return;
    }
    if (!form.password || form.password.length < 6) {
      toast({ title: "ত্রুটি", description: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      // 1. Create Firebase account with email+password
      await emailSignUp(form.email.trim(), form.password);

      // 2. Register profile in backend
      await authApi.register({
        fullName: form.fullName.trim(),
        ispName: form.ispName.trim(),
        phone: form.phone.trim(),
      });

      await refreshProfile();
      toast({ title: "সফল!", description: "আপনার অ্যাকাউন্ট তৈরি হয়েছে।" });
      navigate("/dashboard", { replace: true });
    } catch (error: unknown) {
      const err = error as { code?: string };
      let message = "অ্যাকাউন্ট তৈরি করা যায়নি";

      if (err?.code === 'auth/email-already-in-use') {
        message = "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে। লগইন করুন।";
      } else if (err?.code === 'auth/weak-password') {
        message = "পাসওয়ার্ড আরও শক্তিশালী করুন (কমপক্ষে ৬ অক্ষর)";
      } else if (err?.code === 'auth/invalid-email') {
        message = "সঠিক ইমেইল এড্রেস দিন";
      } else if (error instanceof Error) {
        message = error.message;
      }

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
            অ্যাকাউন্ট <span className="text-gold">তৈরি করুন</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">আপনার তথ্য দিন — শুধু একবারই দিতে হবে</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Full Name */}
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
                  autoFocus
                  className="pl-10"
                />
              </div>
            </div>

            {/* ISP Name */}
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

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="phone">ফোন নম্বর</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                  autoComplete="tel"
                  className="pl-10"
                  maxLength={11}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">ইমেইল এড্রেস</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                  className="pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="new-password"
                  className="pl-10 pr-10"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold disabled:bg-gold/50"
            >
              {loading ? "অপেক্ষা করুন..." : "অ্যাকাউন্ট তৈরি করুন"}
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
