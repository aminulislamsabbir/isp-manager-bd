import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { complaintsApi } from "@/lib/api";
import ComplaintLinkCard from "@/components/dashboard/ComplaintLinkCard";
import StatusBanner from "@/components/dashboard/StatusBanner";
import RecentComplaints, {
  type RecentComplaint,
} from "@/components/dashboard/RecentComplaints";
import ComingSoonCards from "@/components/dashboard/ComingSoonCards";
import { banglaDate } from "@/lib/bangla";
import { LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, loading, signOut, isSuperAdmin } = useAuth();
  const [stats, setStats] = useState({ total: 0, today: 0, open: 0 });
  const [recent, setRecent] = useState<RecentComplaint[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);

  useEffect(() => {
    document.title = "ড্যাশবোর্ড — ISP Manager BD";
    if (!loading && !user) navigate("/login", { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user || !profile) return;
    const load = async () => {
      setRecentLoading(true);
      try {
        const [statsData, complaintsData] = await Promise.all([
          complaintsApi.stats(),
          complaintsApi.list(),
        ]);

        setStats({
          total: statsData.total || 0,
          today: 0, // TODO: add today count to backend if needed
          open: (statsData.new || 0) + (statsData.in_progress || 0),
        });

        // Map backend fields to match RecentComplaint type
        const recentItems = (complaintsData || []).slice(0, 5).map((c: Record<string, unknown>) => ({
          id: c.id,
          ticket_number: c.ticketNumber,
          phone: c.phone,
          category: c.category,
          status: c.status,
          created_at: c.createdAt,
        }));
        setRecent(recentItems);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setRecentLoading(false);
      }
    };
    load();

    // Poll every 30 seconds instead of Supabase realtime
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [user, profile]);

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
            {isSuperAdmin && (
              <Link
                to="/superadmin"
                className="hidden sm:inline-flex items-center gap-1 text-xs text-gold hover:text-gold/80 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                Super Admin
              </Link>
            )}
            <span className="hidden sm:inline text-xs text-white/60 truncate max-w-[200px]">
              {user.phoneNumber}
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
          <ComplaintLinkCard userId={profile?.id || ""} defaultBusinessName={profile?.ispName || undefined} />
          <RecentComplaints items={recent} openCount={stats.open} loading={recentLoading} />
        </div>

        {/* Coming soon */}
        <ComingSoonCards />
      </main>
    </div>
  );
};

export default Dashboard;
