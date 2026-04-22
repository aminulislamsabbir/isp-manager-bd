import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { adminApi } from "@/lib/api";
import StatsCards from "@/components/superadmin/StatsCards";
import IspClientList, { type IspRow } from "@/components/superadmin/IspClientList";
import AllComplaintsTable, { type ComplaintRow } from "@/components/superadmin/AllComplaintsTable";
import SuperAdminComingSoon from "@/components/superadmin/SuperAdminComingSoon";

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { user, loading, signOut, isSuperAdmin } = useAuth();
  const [stats, setStats] = useState({ total_isps: 0, total_complaints: 0, today_complaints: 0 });
  const [isps, setIsps] = useState<IspRow[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => { document.title = "Super Admin — ISP Manager BD"; }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/login", { replace: true }); return; }
    if (!isSuperAdmin) { navigate("/dashboard", { replace: true }); }
  }, [user, loading, isSuperAdmin, navigate]);

  useEffect(() => {
    if (!user || !isSuperAdmin) return;
    const load = async () => {
      setDataLoading(true);
      try {
        const [s, i, c] = await Promise.all([adminApi.stats(), adminApi.isps(), adminApi.complaints({ limit: 20 })]);
        setStats({ total_isps: s.totalIsps || 0, total_complaints: s.totalComplaints || 0, today_complaints: 0 });
        setIsps((i || []).map((x: Record<string, unknown>) => ({
          isp_name: (x.user as Record<string, unknown>)?.fullName || "", business_name: x.businessName,
          slug: x.slug, phone: (x.user as Record<string, unknown>)?.phone || "",
          complaint_count: (x._count as Record<string, unknown>)?.complaints || 0, created_at: x.createdAt,
        })));
        setComplaints(((c.complaints || []) as Record<string, unknown>[]).map((x) => ({
          id: x.id as string, ticket_number: x.ticketNumber as string, customer_name: x.customerName as string,
          phone: x.phone as string, category: x.category as string, status: x.status as string,
          isp_slug: (x.ispSettings as Record<string, unknown>)?.slug as string || "",
          area_name: (x.areaName as string) || null,
          created_at: x.createdAt as string,
        })));
      } catch (e) { console.error("Admin load error:", e); }
      setDataLoading(false);
    };
    load();
  }, [user, isSuperAdmin]);

  if (loading || !user || !isSuperAdmin) {
    return <div className="min-h-screen bg-navy text-white flex items-center justify-center">লোড হচ্ছে...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9]">
      <header className="h-[60px] bg-navy text-white sticky top-0 z-40 border-b border-white/10">
        <div className="h-full max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <div className="font-bold text-lg tracking-tight">
            <span className="text-white">ISP Manager BD</span> <span className="text-white/40">—</span> <span className="text-gold">Super Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-white/60 truncate max-w-[220px]">{user.phoneNumber}</span>
            <Button onClick={async () => { await signOut(); navigate("/", { replace: true }); }} variant="outline" size="sm" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <LogOut className="h-3.5 w-3.5 mr-1" /> লগআউট
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-[1200px] mx-auto px-6 py-6 space-y-6">
        <div><h1 className="text-2xl font-bold text-navy">Super Admin</h1><p className="text-sm text-muted-foreground mt-1">প্ল্যাটফর্মের সম্পূর্ণ নিয়ন্ত্রণ</p></div>
        <StatsCards totalIsps={stats.total_isps} totalComplaints={stats.total_complaints} todayComplaints={stats.today_complaints} loading={dataLoading} />
        <IspClientList items={isps} loading={dataLoading} />
        <AllComplaintsTable items={complaints} loading={dataLoading} />
        <SuperAdminComingSoon />
      </main>
    </div>
  );
};

export default SuperAdmin;
