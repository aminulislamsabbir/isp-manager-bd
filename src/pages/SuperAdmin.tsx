import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import StatsCards from "@/components/superadmin/StatsCards";
import IspClientList, { type IspRow } from "@/components/superadmin/IspClientList";
import AllComplaintsTable, { type ComplaintRow } from "@/components/superadmin/AllComplaintsTable";
import SuperAdminComingSoon from "@/components/superadmin/SuperAdminComingSoon";

const ADMIN_EMAIL = "ai.sabbir.dev@gmail.com";

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();

  const [stats, setStats] = useState({ total_isps: 0, total_complaints: 0, today_complaints: 0 });
  const [isps, setIsps] = useState<IspRow[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    document.title = "Super Admin — ISP Manager BD";
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }
    if (user.email !== ADMIN_EMAIL) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user || user.email !== ADMIN_EMAIL) return;
    const load = async () => {
      setDataLoading(true);
      const [statsRes, ispsRes, compRes] = await Promise.all([
        supabase.rpc("admin_platform_stats"),
        supabase.rpc("admin_list_isps"),
        supabase.rpc("admin_list_complaints", { _limit: 20 }),
      ]);

      if (statsRes.data && statsRes.data.length > 0) {
        const s = statsRes.data[0] as { total_isps: number; total_complaints: number; today_complaints: number };
        setStats({
          total_isps: Number(s.total_isps) || 0,
          total_complaints: Number(s.total_complaints) || 0,
          today_complaints: Number(s.today_complaints) || 0,
        });
      }
      setIsps((ispsRes.data as IspRow[]) ?? []);
      setComplaints((compRes.data as ComplaintRow[]) ?? []);
      setDataLoading(false);
    };
    load();
  }, [user]);

  if (loading || !user || user.email !== ADMIN_EMAIL) {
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
    <div className="min-h-screen bg-[#F1F5F9]">
      <header className="h-[60px] bg-navy text-white sticky top-0 z-40 border-b border-white/10">
        <div className="h-full max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <div className="font-bold text-lg tracking-tight">
            <span className="text-white">ISP Manager BD</span>{" "}
            <span className="text-white/40">—</span>{" "}
            <span className="text-gold">Super Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-white/60 truncate max-w-[220px]">{user.email}</span>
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

      <main className="max-w-[1200px] mx-auto px-6 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy">Super Admin</h1>
          <p className="text-sm text-muted-foreground mt-1">প্ল্যাটফর্মের সম্পূর্ণ নিয়ন্ত্রণ</p>
        </div>

        <StatsCards
          totalIsps={stats.total_isps}
          totalComplaints={stats.total_complaints}
          todayComplaints={stats.today_complaints}
          loading={dataLoading}
        />

        <IspClientList items={isps} loading={dataLoading} />

        <AllComplaintsTable items={complaints} loading={dataLoading} />

        <SuperAdminComingSoon />
      </main>
    </div>
  );
};

export default SuperAdmin;
