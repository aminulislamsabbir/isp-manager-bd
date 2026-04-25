import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { complaintsApi, ispApi } from "@/lib/api";
import ComplaintLinkCard from "@/components/dashboard/ComplaintLinkCard";
import StatusBanner from "@/components/dashboard/StatusBanner";
import RecentComplaints, {
  type RecentComplaint,
} from "@/components/dashboard/RecentComplaints";
import ComingSoonCards from "@/components/dashboard/ComingSoonCards";
import { banglaDate } from "@/lib/bangla";
import { LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="h-32 bg-white/50 rounded-2xl animate-shimmer" />
    <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
      <div className="h-80 bg-white/50 rounded-2xl animate-shimmer" />
      <div className="h-80 bg-white/50 rounded-2xl animate-shimmer" />
    </div>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, signOut, isSuperAdmin } = useAuth();
  const [stats, setStats] = useState({ total: 0, today: 0, open: 0 });
  const [recent, setRecent] = useState<RecentComplaint[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user || !profile) return;
    try {
      setDataLoading(true);
      setError(null);
      
      const [statsData, complaintsData, settingsData] = await Promise.all([
        complaintsApi.stats().catch(err => { console.warn("Stats error:", err); return { total: 0, today: 0 }; }),
        complaintsApi.list().catch(err => { console.warn("List error:", err); return []; }),
        ispApi.getSettings().catch(() => null),
      ]);

      setStats({
        total: statsData?.total || 0,
        today: statsData?.today || 0,
        open: (statsData?.new || 0) + (statsData?.in_progress || 0),
      });

      interface RawComplaint {
        id: string;
        ticketNumber: string;
        phone: string;
        category: string;
        status: string;
        createdAt: string;
      }

      const recentItems = (complaintsData || []).slice(0, 5).map((c: RawComplaint) => ({
        id: c.id,
        ticket_number: c.ticketNumber,
        phone: c.phone,
        category: c.category,
        status: c.status,
        created_at: c.createdAt,
      }));
      setRecent(recentItems);
    } catch (err) {
      console.error("Dashboard load failed:", err);
      setError("ডেটা লোড করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
    } finally {
      setDataLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    document.title = "ড্যাশবোর্ড — ISP Manager BD";
    if (!authLoading && !user) navigate("/login", { replace: true });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [load]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-navy text-white flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gold border-t-transparent" />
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
              {user.phoneNumber || user.email}
            </span>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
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
              স্বাগতম, {profile?.fullName || "ব্যবহারকারী"}! 👋
            </p>
          </div>
          <div className="text-xs text-muted-foreground">{banglaDate()}</div>
        </div>

        {error ? (
          <div className="bg-white p-8 rounded-2xl border border-danger/20 text-center shadow-sm">
            <p className="text-danger font-medium mb-4">{error}</p>
            <Button onClick={load} className="bg-brand-blue hover:bg-navy">
              আবার চেষ্টা করুন
            </Button>
          </div>
        ) : dataLoading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <StatusBanner total={stats.total} today={stats.today} />
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
              <ComplaintLinkCard userId={profile?.id || ""} defaultBusinessName={profile?.ispName || undefined} />
              <RecentComplaints items={recent} openCount={stats.open} loading={false} />
            </div>
          </>
        )}

        {/* Coming soon */}
        <ComingSoonCards />
      </main>
    </div>
  );
};

export default Dashboard;
