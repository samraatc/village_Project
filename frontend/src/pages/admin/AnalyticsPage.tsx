import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { analyticsApi, projectsApi } from "@/api/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { Seo } from "@/components/ui/Seo";
import { currency, compactNumber } from "@/lib/cn";

export default function AnalyticsPage() {
  const { data: dash, isLoading } = useQuery({
    queryKey: ["analytics", "dashboard"],
    queryFn: analyticsApi.dashboard,
  });
  const { data: pStats } = useQuery({
    queryKey: ["projects", "stats"],
    queryFn: projectsApi.stats,
  });

  const monthly = (dash?.contribution.monthly ?? []).map((m) => ({
    name: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
    amount: m.total,
  }));
  const byCategory = (pStats?.byCategory ?? []).map((b) => ({ name: b._id, count: b.count }));

  return (
    <>
      <Seo title="Admin · Analytics" noIndex />
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl text-ink">Analytics</h1>
        <p className="text-sm text-ink-muted">Project and funding performance over time.</p>
      </header>

      {isLoading ? (
        <Skeleton className="h-80" />
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <div className="card p-4 sm:p-6">
            <h2 className="font-display text-lg text-ink mb-3">Monthly contributions</h2>
            <div className="h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid stroke="#f3e4bf" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#6b574a" fontSize={11} />
                  <YAxis
                    stroke="#6b574a"
                    fontSize={11}
                    tickFormatter={(v) => compactNumber(v as number)}
                  />
                  <Tooltip formatter={(v: number) => currency(v)} />
                  <Bar dataKey="amount" fill="#b45a3c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <h2 className="font-display text-lg text-ink mb-3">Projects by category</h2>
            <div className="h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} layout="vertical">
                  <CartesianGrid stroke="#f3e4bf" strokeDasharray="3 3" />
                  <XAxis type="number" stroke="#6b574a" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#6b574a" fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#5a8350" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
