import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { emailSignIn, resetPassword } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, hasProfile, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "লগইন — ISP Manager BD";
    if (!authLoading && user) {
      if (hasProfile) {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/signup", { replace: true });
      }
    }
  }, [user, hasProfile, authLoading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "ত্রুটি", description: "সঠিক ইমেইল এড্রেস দিন", variant: "destructive" });
      return;
    }
    if (!password || password.length < 6) {
      toast({ title: "ত্রুটি", description: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await emailSignIn(email, password);
      toast({ title: "সফল!", description: "সফলভাবে লগইন হয়েছে" });
    } catch (error: unknown) {
      const err = error as { code?: string };
      let message = "লগইন ব্যর্থ";

      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
        message = "ভুল ইমেইল বা পাসওয়ার্ড";
      } else if (err?.code === 'auth/wrong-password') {
        message = "ভুল পাসওয়ার্ড দিয়েছেন";
      } else if (err?.code === 'auth/too-many-requests') {
        message = "অনেকবার চেষ্টা করেছেন। কিছুক্ষণ পর আবার চেষ্টা করুন।";
      } else if (error instanceof Error) {
        message = error.message;
      }

      toast({ title: "ত্রুটি", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email || !email.includes("@")) {
      toast({ title: "ত্রুটি", description: "প্রথমে আপনার ইমেইল লিখুন", variant: "destructive" });
      return;
    }
    try {
      await resetPassword(email);
      toast({ title: "মেইল পাঠানো হয়েছে", description: `${email} এ পাসওয়ার্ড রিসেট লিঙ্ক পাঠানো হয়েছে` });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "রিসেট মেইল পাঠানো যায়নি";
      toast({ title: "ত্রুটি", description: message, variant: "destructive" });
    }
  };

  return (
    <main className="min-h-screen bg-navy text-white flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md bg-card text-card-foreground">
        <CardHeader>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground mb-2">← হোমে ফিরুন</Link>
          <CardTitle className="text-2xl">
            <span className="text-gold">লগইন</span> করুন
          </CardTitle>
          <p className="text-sm text-muted-foreground">আপনার ইমেইল ও পাসওয়ার্ড দিন</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">ইমেইল এড্রেস</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  autoComplete="email"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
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

            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-xs text-primary hover:underline"
            >
              পাসওয়ার্ড ভুলে গেছেন?
            </button>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold disabled:bg-gold/50"
            >
              {loading ? "অপেক্ষা করুন..." : "লগইন করুন"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            নতুন?{" "}
            <Link to="/signup" className="text-primary font-medium hover:underline">অ্যাকাউন্ট তৈরি করুন</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
};

export default Login;
