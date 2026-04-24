import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ConfirmationResult } from "firebase/auth";
import { Phone, ArrowRight, ShieldCheck, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { setupRecaptcha, sendOtp, verifyOtp, emailSignIn, emailSignUp, resetPassword } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, hasProfile, loading: authLoading } = useAuth();
  
  // State
  const [authMethod, setAuthMethod] = useState<"phone" | "email">("phone");
  const [step, setStep] = useState<"input" | "otp">("input");
  
  // Phone State
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  // Email State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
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
      verifier.render().catch(() => {});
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

  // ================= PHONE LOGIN =================
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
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
      setCooldown(60);
      toast({ title: "OTP পাঠানো হয়েছে", description: `${phoneNumber} নম্বরে কোড পাঠানো হয়েছে` });
    } catch (error: unknown) {
      let message = error instanceof Error ? error.message : "OTP পাঠানো যায়নি";
      const err = error as { code?: string };
      if (err?.code === 'auth/too-many-requests' || message.includes('too-many-requests')) {
        message = "আপনি অনেকবার চেষ্টা করেছেন। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।";
      }
      toast({ title: "ত্রুটি", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOtp || phoneOtp.length !== 6) {
      toast({ title: "ত্রুটি", description: "৬ ডিজিটের OTP কোড দিন", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(confirmationResult!, phoneOtp);
      toast({ title: "সফল!", description: "সফলভাবে লগইন হয়েছে" });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "ভুল OTP কোড";
      toast({ title: "ভেরিফিকেশন ব্যর্থ", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // ================= EMAIL LOGIN =================
  const handleEmailAuth = async (e: React.FormEvent) => {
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
      if (isSignUp) {
        await emailSignUp(email, password);
        toast({ title: "সফল!", description: "অ্যাকাউন্ট তৈরি হয়েছে" });
      } else {
        await emailSignIn(email, password);
        toast({ title: "সফল!", description: "সফলভাবে লগইন হয়েছে" });
      }
      // useAuth hook will auto-detect and redirect
    } catch (error: unknown) {
      const err = error as { code?: string };
      let message = "লগইন/সাইনআপ ব্যর্থ";
      
      if (err?.code === 'auth/email-already-in-use') {
        message = "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে। লগইন করুন।";
        setIsSignUp(false);
      } else if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
        message = "ভুল ইমেইল বা পাসওয়ার্ড। সাইনআপ করতে নিচে ক্লিক করুন।";
      } else if (err?.code === 'auth/wrong-password') {
        message = "ভুল পাসওয়ার্ড দিয়েছেন";
      } else if (err?.code === 'auth/weak-password') {
        message = "পাসওয়ার্ড আরও শক্তিশালী করুন (কমপক্ষে ৬ অক্ষর)";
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

  const resetStep = () => {
    setStep("input");
    setPhoneOtp("");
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
            {step === "otp" ? "OTP কোড দিন" : "লগইন করতে আপনার তথ্য দিন"}
          </p>
        </CardHeader>
        <CardContent>
          <Tabs 
            value={authMethod} 
            onValueChange={(val) => {
              setAuthMethod(val as "phone" | "email");
              resetStep();
            }}
            className="w-full"
          >
            {step === "input" && (
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="phone">ফোন</TabsTrigger>
                <TabsTrigger value="email">ইমেইল</TabsTrigger>
              </TabsList>
            )}

            {/* PHONE TAB CONTENT */}
            <TabsContent value="phone">
              {step === "input" ? (
                <form onSubmit={handleSendPhoneOtp} className="space-y-4">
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
                  </div>
                  <Button 
                    type="submit" 
                    disabled={loading || cooldown > 0} 
                    className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold disabled:bg-gold/50"
                  >
                    {loading ? "অপেক্ষা করুন..." : cooldown > 0 ? (
                      `${cooldown} সেকেন্ড পর চেষ্টা করুন`
                    ) : (
                      <>OTP পাঠান <ArrowRight className="ml-2 h-4 w-4" /></>
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyPhoneOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneOtp">OTP কোড</Label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phoneOtp"
                        type="text"
                        placeholder="XXXXXX"
                        value={phoneOtp}
                        onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ""))}
                        required
                        autoFocus
                        autoComplete="one-time-code"
                        className="pl-10 text-center tracking-widest text-lg"
                        maxLength={6}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{phoneNumber} নম্বরে পাঠানো কোড দিন</p>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold">
                    {loading ? "যাচাই করা হচ্ছে..." : "ভেরিফাই করুন"}
                  </Button>
                  <button type="button" onClick={resetStep} className="w-full text-sm text-muted-foreground hover:text-foreground">
                    অন্য নম্বর ব্যবহার করুন
                  </button>
                </form>
              )}
            </TabsContent>

            {/* EMAIL TAB CONTENT */}
            <TabsContent value="email">
              <form onSubmit={handleEmailAuth} className="space-y-4">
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
                      autoComplete={isSignUp ? "new-password" : "current-password"}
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
                
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-primary hover:underline"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                )}

                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full bg-gold text-navy hover:bg-gold/90 font-semibold disabled:bg-gold/50"
                >
                  {loading ? "অপেক্ষা করুন..." : isSignUp ? "সাইনআপ করুন" : "লগইন করুন"}
                </Button>

                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-sm text-muted-foreground hover:text-foreground"
                >
                  {isSignUp ? "অ্যাকাউন্ট আছে? লগইন করুন" : "নতুন? সাইনআপ করুন"}
                </button>
              </form>
            </TabsContent>
          </Tabs>

          {/* Invisible reCAPTCHA container for Phone Auth */}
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
