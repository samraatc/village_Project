import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Users,
  MessageSquare,
  Inbox,
  HandCoins,
  ArrowRight,
  Settings as SettingsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { analyticsApi } from "@/api/endpoints";
import { StatCard } from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Seo } from "@/components/ui/Seo";
import { currency, compactNumber } from "@/lib/cn";

const PIE_COLORS = ["#b45a3c", "#d99c3b", "#5a8350", "#943d22", "#76321f", "#34522e"];

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["analytics", "dashboard"],
    queryFn: analyticsApi.dashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  const monthly = (data?.contribution.monthly ?? []).map((m) => ({
    name: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
    amount: m.total,
  }));
  const byStatus = (data?.projectByStatus ?? []).map((s) => ({ name: s._id, value: s.count }));

  return (
    <>
      <Seo title="Admin · Dashboard" noIndex />

      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Dashboard</h1>
          <p className="text-sm text-ink-muted">A snapshot of village activity and accountability.</p>
        </div>
        <Link to="/account">
          <Button variant="outline" size="sm" leftIcon={<SettingsIcon className="w-4 h-4" />}>
            My account & preferences
          </Button>
        </Link>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard
          label="Total projects"
          value={compactNumber(data?.counts.projects ?? 0)}
          icon={<FolderKanban className="w-4 h-4" />}
          tint="clay"
        />
        <StatCard
          label="Total funding"
          value={currency(data?.contribution.totals.total ?? 0)}
          icon={<HandCoins className="w-4 h-4" />}
          tint="sage"
        />
        <StatCard
          label="Pending comments"
          value={compactNumber(data?.counts.pendingComments ?? 0)}
          icon={<MessageSquare className="w-4 h-4" />}
          tint="amber"
        />
        <StatCard
          label="Pending requests"
          value={compactNumber(data?.counts.pendingRequests ?? 0)}
          icon={<Inbox className="w-4 h-4" />}
          tint="neutral"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <div className="card p-4 sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg text-ink">Monthly contributions</h2>
          </div>
          <div className="h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="contribGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b45a3c" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#b45a3c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b574a" fontSize={11} />
                <YAxis
                  stroke="#6b574a"
                  fontSize={11}
                  tickFormatter={(v) => compactNumber(v as number)}
                />
                <Tooltip formatter={(v: number) => currency(v)} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#b45a3c"
                  strokeWidth={2}
                  fill="url(#contribGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <h2 className="font-display text-lg text-ink mb-2">Projects by status</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" outerRadius="75%">
                  {byStatus.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Most viewed */}
      <section className="card p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg text-ink">Most viewed projects</h2>
          <Link
            to="/admin/projects"
            className="text-sm text-clay-700 hover:text-clay-800 inline-flex items-center gap-1"
          >
            Manage projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-ink-muted">
              <tr>
                <th className="py-2 pr-4 font-medium">Project</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Category</th>
                <th className="py-2 pr-4 font-medium">Views</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {(data?.topViewed ?? []).map((p) => (
                <tr key={p._id}>
                  <td className="py-2 pr-4">
                    <Link to={`/projects/${p.slug}`} className="font-medium text-ink hover:text-clay-700">
                      {p.title}
                    </Link>
                  </td>
                  <td className="py-2 pr-4">
                    <Badge variant="info">{p.status}</Badge>
                  </td>
                  <td className="py-2 pr-4 text-ink-muted">{p.category}</td>
                  <td className="py-2 pr-4 text-ink-muted">{compactNumber(p.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
