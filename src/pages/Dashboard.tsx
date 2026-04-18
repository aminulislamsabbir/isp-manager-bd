import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import ComplaintLinkCard from "@/components/dashboard/ComplaintLinkCard";
import { Inbox } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [profileName, setProfileName] = useState<string | undefined>();

  useEffect(() => {
    document.title = "ড্যাশবোর্ড — ISP Manager BD";
    if (!loading && !user) navigate("/login", { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("isp_name")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfileName(data?.isp_name ?? undefined));
  }, [user]);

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
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <h1 className="text-2xl font-bold">
            ড্যাশবোর্ড <span className="text-gold">— ISP Manager BD</span>
          </h1>
          <Button onClick={handleLogout} variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
            লগআউট
          </Button>
        </div>

        <div className="grid gap-4">
          <Card className="bg-card text-card-foreground">
            <CardHeader>
              <CardTitle>স্বাগতম! 👋</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">আপনি লগইন করেছেন:</p>
              <p className="font-medium">{user.email}</p>
            </CardContent>
          </Card>

          <Card className="bg-card text-card-foreground">
            <CardContent className="p-4">
              <Link to="/dashboard/complaints">
                <Button variant="outline" className="w-full justify-start">
                  <Inbox className="h-4 w-4 mr-2" />
                  অভিযোগ Inbox দেখুন
                </Button>
              </Link>
            </CardContent>
          </Card>

          <ComplaintLinkCard userId={user.id} defaultBusinessName={profileName} />
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
