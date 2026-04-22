import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { complaintsApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Phone, Loader2, User, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type Complaint = {
  id: string;
  ticket_number: string;
  customer_name: string;
  phone: string;
  category: string;
  description: string;
  image_url: string | null;
  status: string;
  created_at: string;
  area_name: string | null;
  building_name: string | null;
};

const statusLabels: Record<string, string> = {
  new: "নতুন",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
};

const getCategoryStyle = (cat: string) => {
  const c = cat.toLowerCase();
  if (c.includes("internet") || c.includes("ইন্টারনেট"))
    return { bg: "#FEE2E2", text: "#991B1B" };
  if (c.includes("bill") || c.includes("বিল"))
    return { bg: "#FEF9C3", text: "#854D0E" };
  if (c.includes("slow") || c.includes("speed") || c.includes("স্লো"))
    return { bg: "#DBEAFE", text: "#1E40AF" };
  if (c.includes("router") || c.includes("রাউটার"))
    return { bg: "#EDE9FE", text: "#5B21B6" };
  return { bg: "#F3F4F6", text: "#374151" };
};

const getStatusStyle = (status: string) => {
  if (status === "new") return { dot: "#EA580C", text: "#EA580C" };
  if (status === "in_progress") return { dot: "#2563EB", text: "#2563EB" };
  return { dot: "#16A34A", text: "#16A34A" };
};

const FILTERS = [
  { value: "all", label: "সব" },
  { value: "new", label: "নতুন" },
  { value: "in_progress", label: "চলমান" },
  { value: "resolved", label: "সমাধান হয়েছে" },
];

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:4000';

const Complaints = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    document.title = "অভিযোগ — ISP Manager BD";
    if (!authLoading && !user) navigate("/login", { replace: true });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const data = await complaintsApi.list();
        // Map camelCase backend response to snake_case for UI compatibility
        const mapped = (data || []).map((c: Record<string, unknown>) => ({
          id: c.id,
          ticket_number: c.ticketNumber,
          customer_name: c.customerName,
          phone: c.phone,
          category: c.category,
          description: c.description,
          image_url: c.imageUrl ? `${API_BASE}${c.imageUrl}` : null,
          status: c.status,
          created_at: c.createdAt,
          area_name: c.areaName,
          building_name: c.buildingName,
        }));
        setItems(mapped);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "লোড করা যায়নি";
        toast({ title: "লোড করা যায়নি", description: message, variant: "destructive" });
      }
      setLoading(false);
    };
    load();

    // Poll every 30 seconds instead of Supabase realtime
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [user, toast]);

  const updateStatus = async (id: string, status: string) => {
    const prev = items;
    setItems((curr) => curr.map((c) => (c.id === id ? { ...c, status } : c)));
    try {
      await complaintsApi.updateStatus(id, status);
      toast({ title: "✅ স্ট্যাটাস আপডেট হয়েছে" });
    } catch (error: unknown) {
      setItems(prev);
      const message = error instanceof Error ? error.message : "আপডেট করা যায়নি";
      toast({ title: "আপডেট করা যায়নি", description: message, variant: "destructive" });
    }
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);
  const openCount = items.filter((i) => i.status === "new" || i.status === "in_progress").length;

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F1F5F9" }}>
        লোড হচ্ছে...
      </div>
    );
  }

  return (
    <main className="min-h-screen" style={{ background: "#F1F5F9" }}>
      <div className="mx-auto max-w-[900px] p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5 flex-wrap">
          <div className="flex items-start gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className="rounded-lg border-border bg-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-[22px] font-bold leading-tight" style={{ color: "#0B2545" }}>
                অভিযোগ Inbox
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                সব গ্রাহকের অভিযোগ এখানে আসে
              </p>
            </div>
          </div>
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
            style={{ background: "#FEE2E2", color: "#991B1B" }}
          >
            🔴 {openCount} টি Open
          </div>
        </div>

        {/* Filter pills */}
        <div className="bg-white rounded-xl border p-3 mb-5 flex gap-2 flex-wrap" style={{ borderColor: "#E2E8F0" }}>
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
                  active
                    ? "text-white border-transparent"
                    : "bg-white text-muted-foreground hover:bg-secondary"
                )}
                style={
                  active
                    ? { background: "#0B2545" }
                    : { borderColor: "#E2E8F0" }
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center" style={{ borderColor: "#E2E8F0" }}>
            <div className="text-[80px] leading-none mb-3">📭</div>
            <p className="text-[18px] font-semibold" style={{ color: "#334155" }}>
              এখনো কোনো অভিযোগ নেই
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              গ্রাহকরা QR code scan করে অভিযোগ পাঠালে এখানে দেখাবে
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => {
              const cs = getCategoryStyle(c.category);
              const ss = getStatusStyle(c.status);
              return (
                <div
                  key={c.id}
                  className="bg-white rounded-[14px] border px-6 py-5 transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
                  style={{ borderColor: "#E2E8F0" }}
                >
                  {/* Top row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{ background: cs.bg, color: cs.text }}
                      >
                        {c.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-md border text-xs font-num text-muted-foreground" style={{ borderColor: "#E2E8F0" }}>
                        #{c.ticket_number}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: ss.dot }}
                        />
                        <span style={{ color: ss.text }}>{statusLabels[c.status] || c.status}</span>
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center gap-1.5 text-sm font-num font-medium hover:underline"
                        style={{ color: "#0B2545" }}
                      >
                        <Phone className="h-4 w-4" /> {c.phone}
                      </a>
                      {(c.area_name || c.building_name) && (
                        <div className="text-[13px]" style={{ color: "#64748B" }}>
                          📍 {c.area_name}
                          {c.area_name && c.building_name ? " • " : ""}
                          {c.building_name}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Middle */}
                  <div className="space-y-1 mb-3">
                    {c.customer_name && (
                      <div className="flex items-center gap-1.5 font-bold" style={{ color: "#0B2545" }}>
                        <User className="h-4 w-4" /> {c.customer_name}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(c.created_at).toLocaleString("bn-BD")}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 pt-1">
                      {c.description}
                    </p>
                  </div>

                  {c.image_url && (
                    <a href={c.image_url} target="_blank" rel="noreferrer" className="inline-block mb-3">
                      <img
                        src={c.image_url}
                        alt="অভিযোগের ছবি"
                        loading="lazy"
                        className="max-h-32 rounded border"
                        style={{ borderColor: "#E2E8F0" }}
                      />
                    </a>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap pt-3 border-t items-center" style={{ borderColor: "#E2E8F0" }}>
                    {c.status === "resolved" ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "#16A34A" }}>
                        ✅ এই অভিযোগ সমাধান হয়েছে
                      </span>
                    ) : (
                      <>
                        {c.status !== "in_progress" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStatus(c.id, "in_progress")}
                          >
                            চলমান করুন
                          </Button>
                        )}
                        <Button
                          size="sm"
                          onClick={() => updateStatus(c.id, "resolved")}
                          className="text-white"
                          style={{ background: "#0B2545" }}
                        >
                          সমাধান হয়েছে
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default Complaints;
