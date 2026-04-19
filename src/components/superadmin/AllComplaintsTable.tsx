import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { banglaRelative } from "@/lib/bangla";

export interface ComplaintRow {
  id: string;
  ticket_number: string;
  isp_slug: string;
  customer_name: string;
  phone: string;
  area_name: string | null;
  category: string;
  status: string;
  created_at: string;
}

const statusBn: Record<string, { label: string; cls: string }> = {
  new: { label: "নতুন", cls: "bg-brandblue/15 text-brandblue" },
  in_progress: { label: "চলমান", cls: "bg-gold/20 text-navy" },
  resolved: { label: "সমাধান", cls: "bg-success/15 text-success" },
};

interface Props {
  items: ComplaintRow[];
  loading?: boolean;
}

const AllComplaintsTable = ({ items, loading }: Props) => {
  return (
    <Card className="rounded-[14px] border-0 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-border">
        <h2 className="text-lg font-bold text-navy">সব ISP-এর অভিযোগ</h2>
        <p className="text-xs text-muted-foreground mt-0.5">প্ল্যাটফর্মে আসা সব complaint একসাথে</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-muted-foreground">লোড হচ্ছে...</div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center">
          <div className="text-4xl mb-2">📭</div>
          <p className="text-sm text-muted-foreground">কোনো অভিযোগ নেই</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy text-white">
              <tr>
                <th className="text-left px-4 py-3 font-medium">ISP</th>
                <th className="text-left px-4 py-3 font-medium">গ্রাহক</th>
                <th className="text-left px-4 py-3 font-medium">ফোন</th>
                <th className="text-left px-4 py-3 font-medium">এলাকা</th>
                <th className="text-left px-4 py-3 font-medium">সমস্যা</th>
                <th className="text-left px-4 py-3 font-medium">স্ট্যাটাস</th>
                <th className="text-left px-4 py-3 font-medium">তারিখ</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row, i) => {
                const s = statusBn[row.status] ?? { label: row.status, cls: "bg-muted text-foreground" };
                return (
                  <tr
                    key={row.id}
                    className={`h-[52px] border-b border-border/40 hover:bg-blue-50 transition-colors ${
                      i % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                    }`}
                  >
                    <td className="px-4 py-3 text-xs font-num text-brandblue">{row.isp_slug || "—"}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{row.customer_name}</td>
                    <td className="px-4 py-3 text-xs font-num text-muted-foreground">{row.phone}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{row.area_name || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="rounded-full text-xs">{row.category}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>
                        {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{banglaRelative(row.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default AllComplaintsTable;
