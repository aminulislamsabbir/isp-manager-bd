import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Phone, Loader2, ImageIcon } from "lucide-react";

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
};

const statusLabels: Record<string, string> = {
  new: "নতুন",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
};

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
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        toast({ title: "লোড করা যায়নি", description: error.message, variant: "destructive" });
      } else {
        setItems(data || []);
      }
      setLoading(false);
    };
    load();

    const channel = supabase
      .channel("complaints-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "complaints" },
        (payload) => {
          setItems((prev) => [payload.new as Complaint, ...prev]);
          toast({ title: "🔔 নতুন অভিযোগ এসেছে!", description: (payload.new as Complaint).customer_name });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "complaints" },
        (payload) => {
          setItems((prev) =>
            prev.map((c) => (c.id === (payload.new as Complaint).id ? (payload.new as Complaint) : c))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  const updateStatus = async (id: string, status: string) => {
    const prev = items;
    setItems((curr) => curr.map((c) => (c.id === id ? { ...c, status } : c)));
    const { error } = await supabase.from("complaints").update({ status }).eq("id", id);
    if (error) {
      setItems(prev);
      toast({ title: "আপডেট করা যায়নি", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "✅ স্ট্যাটাস আপডেট হয়েছে" });
    }
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);
  const newCount = items.filter((i) => i.status === "new").length;

  if (authLoading || !user) {
    return <div className="min-h-screen bg-navy text-white flex items-center justify-center">লোড হচ্ছে...</div>;
  }

  return (
    <main className="min-h-screen bg-navy text-white px-4 py-8">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">
            অভিযোগ Inbox
            {newCount > 0 && (
              <Badge className="ml-2 bg-gold text-navy">{newCount} নতুন</Badge>
            )}
          </h1>
        </div>

        <Tabs value={filter} onValueChange={setFilter} className="mb-6">
          <TabsList className="bg-white/10">
            <TabsTrigger value="all">সব</TabsTrigger>
            <TabsTrigger value="new">নতুন</TabsTrigger>
            <TabsTrigger value="in_progress">চলমান</TabsTrigger>
            <TabsTrigger value="resolved">সমাধান হয়েছে</TabsTrigger>
          </TabsList>
        </Tabs>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="bg-card text-card-foreground">
            <CardContent className="py-12 text-center text-muted-foreground">
              কোনো অভিযোগ নেই
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => (
              <Card key={c.id} className="bg-card text-card-foreground">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{c.customer_name}</span>
                        <Badge variant="outline" className="font-num text-xs">
                          #{c.ticket_number}
                        </Badge>
                        <Badge
                          className={
                            c.status === "new"
                              ? "bg-gold/20 text-gold border-gold/30"
                              : c.status === "in_progress"
                              ? "bg-brand-blue/20 text-brand-blue border-brand-blue/30"
                              : "bg-success/20 text-success border-success/30"
                          }
                          variant="outline"
                        >
                          {statusLabels[c.status] || c.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {c.category} •{" "}
                        {new Date(c.created_at).toLocaleString("bn-BD")}
                      </p>
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1 text-sm text-brand-blue hover:underline"
                    >
                      <Phone className="h-4 w-4" /> {c.phone}
                    </a>
                  </div>

                  <p className="text-sm whitespace-pre-wrap">{c.description}</p>

                  {c.image_url && (
                    <a href={c.image_url} target="_blank" rel="noreferrer" className="inline-block">
                      <img
                        src={c.image_url}
                        alt="অভিযোগের ছবি"
                        loading="lazy"
                        className="max-h-40 rounded border"
                      />
                    </a>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    {c.status !== "in_progress" && (
                      <Button size="sm" variant="outline" onClick={() => updateStatus(c.id, "in_progress")}>
                        চলমান করুন
                      </Button>
                    )}
                    {c.status !== "resolved" && (
                      <Button size="sm" onClick={() => updateStatus(c.id, "resolved")}>
                        সমাধান হয়েছে
                      </Button>
                    )}
                    {c.status !== "new" && (
                      <Button size="sm" variant="ghost" onClick={() => updateStatus(c.id, "new")}>
                        নতুন এ ফেরান
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Complaints;
