import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ConfirmationResult } from "firebase/auth";
import { Phone, ArrowRight, ShieldCheck } from "lucide-react";
import { setupRecaptcha, sendOtp, verifyOtp } from "@/lib/firebase";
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
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Pre-load reCAPTCHA as early as possible
  useEffect(() => {
    try {
      const verifier = setupRecaptcha("recaptcha-container");
      // Calling render() early forces Google to load the required scripts
      // in the background while the user is typing their phone number
      verifier.render().catch(() => {
        // Ignore if already rendered or rendering
      });
    } catch (e) {
      console.error("Error pre-loading recaptcha:", e);
    }
  }, []);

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

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cooldown > 0) return;

    if (!phoneNumber || phoneNumber.length < 11) {
      toast({ title: "ত্রুটি", description: "সঠিক ফোন নম্বর দিন (১১ ডিজিট)", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const recaptchaVerifier = setupRecaptcha("recaptcha-container");
      const result = await sendOtp(phoneNumber, recaptchaVerifier);
      setConfirmationResult(result);
      setStep("otp");
      setCooldown(60); // Start 60s cooldown
      toast({ title: "OTP পাঠানো হয়েছে", description: `${phoneNumber} নম্বরে কোড পাঠানো হয়েছে` });
    } catch (error: unknown) {
      let message = error instanceof Error ? error.message : "OTP পাঠানো যায়নি";
      
      // Handle rate limiting gracefully
      const err = error as { code?: string };
      if (err?.code === 'auth/too-many-requests' || message.includes('too-many-requests')) {
        message = "আপনি অনেকবার চেষ্টা করেছেন। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।";
      }
      
      toast({ title: "ত্রুটি", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otpCode || otpCode.length !== 6) {
      toast({ title: "ত্রুটি", description: "৬ ডিজিটের OTP কোড দিন", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(confirmationResult!, otpCode);
      // useAuth hook will automatically detect the state change
      // and redirect based on profile existence
      toast({ title: "সফল!", description: "সফলভাবে লগইন হয়েছে" });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "ভুল OTP কোড";
      toast({ title: "ভেরিফিকেশন ব্যর্থ", description: message, variant: "destructive" });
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
            <span className="text-gold">লগইন</span> করুন
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {step === "phone" ? "আপনার ফোন নম্বর দিন" : "OTP কোড দিন"}
          </p>
        </CardHeader>
        <CardContent>
          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">ফোন নম্বর</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    autoFocus
                    autoComplete="tel"
                    className="pl-10"
                    maxLength={11}
                  />
                </div>
                <p className="text-xs text-muted-foreground">বাংলাদেশের ১১ ডিজিটের মোবাইল নম্বর দিন</p>
              </div>
              <Button 
                type="submit" 
                disabled={loading || cooldown > 0} 
                className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold disabled:bg-gold/50"
              >
                {loading ? "অপেক্ষা করুন..." : cooldown > 0 ? (
                  `${cooldown} সেকেন্ড পর আবার চেষ্টা করুন`
                ) : (
                  <>OTP পাঠান <ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">OTP কোড</Label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="otp"
                    type="text"
                    placeholder="XXXXXX"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    className="pl-10 text-center tracking-widest text-lg"
                    maxLength={6}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{phoneNumber} নম্বরে পাঠানো ৬ ডিজিটের কোড দিন</p>
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold">
                {loading ? "যাচাই করা হচ্ছে..." : "ভেরিফাই করুন"}
              </Button>
              <button
                type="button"
                onClick={() => { setStep("phone"); setOtpCode(""); }}
                className="w-full text-sm text-muted-foreground hover:text-foreground"
              >
                অন্য নম্বর ব্যবহার করুন
              </button>
            </form>
          )}

          {/* Invisible reCAPTCHA container */}
          <div id="recaptcha-container" ref={recaptchaRef}></div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            নতুন?{" "}
            <Link to="/signup" className="text-primary font-medium hover:underline">Free Trial শুরু করুন</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
};

export default Login;
