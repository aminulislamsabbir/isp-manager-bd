import { Link } from "react-router-dom";
import { Ticket, Phone, Clock, Inbox, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toBn, banglaRelative } from "@/lib/bangla";

export interface RecentComplaint {
  id: string;
  ticket_number: string;
  phone: string;
  category: string;
  status: string;
  created_at: string;
}

interface Props {
  items: RecentComplaint[];
  openCount: number;
  loading?: boolean;
}

const statusBn: Record<string, string> = {
  new: "নতুন",
  in_progress: "চলমান",
  resolved: "সমাধান",
  closed: "বন্ধ",
};

const RecentComplaints = ({ items, openCount, loading }: Props) => {
  return (
    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm h-full flex flex-col">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gold/15 text-gold flex items-center justify-center">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-navy">সাম্প্রতিক অভিযোগ</h3>
            <p className="text-xs text-muted-foreground">শেষ ৫টি টিকেট</p>
          </div>
        </div>
        {openCount > 0 && (
          <Badge className="bg-danger text-white hover:bg-danger">
            Open: <span className="font-num ml-1">{toBn(openCount)}</span>
          </Badge>
        )}
      </div>

      <div className="flex-1 flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            লোড হচ্ছে...
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-sm text-muted-foreground">এখনো কোনো অভিযোগ নেই</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              link বা QR শেয়ার করুন
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((c) => {
              const isOpen = c.status === "new" || c.status === "in_progress";
              return (
                <li
                  key={c.id}
                  className="rounded-lg border border-border/70 px-3 py-2.5 hover:bg-secondary/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <a
                      href={`tel:${c.phone}`}
                      className="flex items-center gap-1.5 font-num text-sm text-navy font-medium hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {toBn(c.phone)}
                    </a>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isOpen
                          ? "bg-danger/15 text-danger"
                          : "bg-success/15 text-success"
                      }`}
                    >
                      {isOpen ? "🔴" : "🟢"} {statusBn[c.status] ?? c.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate">⚡ {c.category}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <Clock className="h-3 w-3" />
                      {banglaRelative(c.created_at)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Link
        to="/dashboard/complaints"
        className="mt-4 inline-flex items-center justify-center gap-1 text-sm text-brandblue hover:text-navy font-medium pt-3 border-t border-border"
      >
        সব অভিযোগ দেখুন <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
};

export default RecentComplaints;
