import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();

  useEffect(() => {
    document.title = "ড্যাশবোর্ড — ISP Manager BD";
    if (!loading && !user) navigate("/login", { replace: true });
  }, [user, loading, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen bg-navy text-white flex items-center justify-center">লোড হচ্ছে...</div>;
  }

  const handleLogout = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <main className="min-h-screen bg-navy text-white px-4 py-12">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">
            ড্যাশবোর্ড <span className="text-gold">— ISP Manager BD</span>
          </h1>
          <Button onClick={handleLogout} variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
            লগআউট
          </Button>
        </div>
        <Card className="bg-card text-card-foreground">
          <CardHeader>
            <CardTitle>স্বাগতম! 👋</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">আপনি লগইন করেছেন:</p>
            <p className="font-medium">{user.email}</p>
            <p className="text-sm text-muted-foreground mt-4">
              শীঘ্রই এখানে আপনার গ্রাহক, বিল ও SMS ম্যানেজমেন্ট সব কিছু থাকবে।
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default Dashboard;
