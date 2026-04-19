import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { banglaDate, toBn } from "@/lib/bangla";

export interface IspRow {
  user_id: string;
  business_name: string;
  slug: string;
  email: string;
  created_at: string;
  complaint_count: number;
}

interface Props {
  items: IspRow[];
  loading?: boolean;
}

const IspClientList = ({ items, loading }: Props) => {
  return (
    <Card className="rounded-[14px] border-0 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-border">
        <h2 className="text-lg font-bold text-navy">ISP Client তালিকা</h2>
        <p className="text-xs text-muted-foreground mt-0.5">সব নিবন্ধিত ISP মালিক</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-muted-foreground">লোড হচ্ছে...</div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center">
          <div className="text-4xl mb-2">📭</div>
          <p className="text-sm text-muted-foreground">এখনো কোনো ISP যোগ দেয়নি</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy text-white">
              <tr>
                <th className="text-left px-4 py-3 font-medium">ব্যবসার নাম</th>
                <th className="text-left px-4 py-3 font-medium">Slug</th>
                <th className="text-left px-4 py-3 font-medium">ইমেইল</th>
                <th className="text-left px-4 py-3 font-medium">যোগদান</th>
                <th className="text-left px-4 py-3 font-medium">অভিযোগ</th>
                <th className="text-left px-4 py-3 font-medium">Plan</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row, i) => (
                <tr
                  key={row.user_id}
                  className={`h-[52px] border-b border-border/40 hover:bg-blue-50 transition-colors ${
                    i % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                  }`}
                >
                  <td className="px-4 py-3 font-medium text-foreground">{row.business_name}</td>
                  <td className="px-4 py-3">
                    {row.slug ? (
                      <a
                        href={`/c/${row.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brandblue hover:underline font-num text-xs"
                      >
                        /c/{row.slug}
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{row.email || "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{banglaDate(new Date(row.created_at))}</td>
                  <td className="px-4 py-3 font-num font-semibold text-navy">{toBn(row.complaint_count)}</td>
                  <td className="px-4 py-3">
                    <Badge className="bg-gold/20 text-navy hover:bg-gold/20 border-0 rounded-full">
                      Free MVP
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default IspClientList;
