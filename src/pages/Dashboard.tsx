import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import ComplaintLinkCard from "@/components/dashboard/ComplaintLinkCard";
import StatusBanner from "@/components/dashboard/StatusBanner";
import RecentComplaints, {
  type RecentComplaint,
} from "@/components/dashboard/RecentComplaints";
import ComingSoonCards from "@/components/dashboard/ComingSoonCards";
import { banglaDate } from "@/lib/bangla";
import { LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";

const ADMIN_EMAIL = "ai.sabbir.dev@gmail.com";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [profileName, setProfileName] = useState<string | undefined>();
  const [stats, setStats] = useState({ total: 0, today: 0, open: 0 });
  const [recent, setRecent] = useState<RecentComplaint[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);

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

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setRecentLoading(true);
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const [totalRes, todayRes, openRes, recentRes] = await Promise.all([
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .eq("isp_owner_id", user.id),
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .eq("isp_owner_id", user.id)
          .gte("created_at", startOfDay.toISOString()),
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .eq("isp_owner_id", user.id)
          .in("status", ["new", "in_progress"]),
        supabase
          .from("complaints")
          .select("id, ticket_number, phone, category, status, created_at")
          .eq("isp_owner_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      setStats({
        total: totalRes.count ?? 0,
        today: todayRes.count ?? 0,
        open: openRes.count ?? 0,
      });
      setRecent((recentRes.data as RecentComplaint[]) ?? []);
      setRecentLoading(false);
    };
    load();

    const channel = supabase
      .channel("dashboard-complaints")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "complaints", filter: `isp_owner_id=eq.${user.id}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-navy text-white flex items-center justify-center">
        লোড হচ্ছে...
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-secondary/40">
      {/* Top Navbar */}
      <header className="h-[60px] bg-navy text-white sticky top-0 z-40 border-b border-white/10">
        <div className="h-full max-w-[1100px] mx-auto px-6 flex items-center justify-between">
          <div className="font-bold text-lg tracking-tight">
            <span className="text-white">ISP</span>{" "}
            <span className="text-gold">Manager BD</span>
          </div>
          <div className="flex items-center gap-3">
            {user.email === ADMIN_EMAIL && (
              <Link
                to="/superadmin"
                className="hidden sm:inline-flex items-center gap-1 text-xs text-gold hover:text-gold/80 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                Super Admin
              </Link>
            )}
            <span className="hidden sm:inline text-xs text-white/60 truncate max-w-[200px]">
              {user.email}
            </span>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5 mr-1" />
              লগআউট
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1100px] mx-auto px-6 py-6 space-y-6">
        {/* Page header */}
        <div className="flex items-end justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold text-navy">ড্যাশবোর্ড</h1>
            <p className="text-sm text-muted-foreground mt-1">
              আপনার ISP-এর সম্পূর্ণ নিয়ন্ত্রণ এক জায়গায়
            </p>
          </div>
          <div className="text-xs text-muted-foreground">{banglaDate()}</div>
        </div>

        {/* Status banner */}
        <StatusBanner total={stats.total} today={stats.today} />

        {/* Two column grid */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
          <ComplaintLinkCard userId={user.id} defaultBusinessName={profileName} />
          <RecentComplaints items={recent} openCount={stats.open} loading={recentLoading} />
        </div>

        {/* Coming soon */}
        <ComingSoonCards />
      </main>
    </div>
  );
};

export default Dashboard;
