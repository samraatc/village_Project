import { useQuery } from "@tanstack/react-query";
import { HandCoins, Users, TrendingUp, Calendar } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { contributionsApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { currency, compactNumber } from "@/lib/cn";

const TYPE_LABELS: Record<string, string> = {
  government: "Government",
  ngo: "NGO",
  donation: "Donation",
  volunteer: "Volunteer",
  community: "Community",
  other: "Other",
};
const COLORS = ["#b45a3c", "#5a8350", "#d99c3b", "#943d22", "#76321f", "#2c1f17"];

export default function Contributions() {
  const { data: stats, isLoading: sLoading } = useQuery({
    queryKey: ["contributions", "stats"],
    queryFn: () => contributionsApi.stats(),
  });
  const { data: list, isLoading: lLoading } = useQuery({
    queryKey: ["contributions", { limit: 20 }],
    queryFn: () => contributionsApi.list({ limit: 20 }),
  });

  const monthly = (stats?.monthly ?? []).map((m) => ({
    name: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
    amount: m.total,
  }));
  const byType = (stats?.byType ?? []).map((t) => ({
    name: TYPE_LABELS[t._id] ?? t._id,
    value: t.total,
  }));

  return (
    <>
      <Seo
        title="Contributions & Funding"
        description="Public funding sources, donations, and transparency overview for the village."
      />

      <div className="container-page">
        <header className="mb-8">
          <h1 className="section-title">Funding & contributions</h1>
          <p className="section-sub">
            A live, transparent ledger of every rupee — and resource — supporting our village.
          </p>
        </header>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {[
            {
              label: "Total funding received",
              value: stats?.totals.total ?? 0,
              fmt: currency,
              icon: HandCoins,
              color: "clay",
            },
            {
              label: "Contributors",
              value: stats?.totals.count ?? 0,
              fmt: compactNumber,
              icon: Users,
              color: "sage",
            },
            {
              label: "Sources",
              value: stats?.byType.length ?? 0,
              fmt: compactNumber,
              icon: TrendingUp,
              color: "clay",
            },
            {
              label: "Months tracked",
              value: stats?.monthly.length ?? 0,
              fmt: compactNumber,
              icon: Calendar,
              color: "sage",
            },
          ].map(({ label, value, fmt, icon: Icon, color }) => (
            <div key={label} className="card p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-ink-muted">{label}</span>
                <span
                  className={`w-8 h-8 rounded-lg grid place-items-center ${
                    color === "clay" ? "bg-clay-50 text-clay-600" : "bg-sage-100 text-sage-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold text-ink mt-1.5">
                {sLoading ? <Skeleton className="h-7 w-24" /> : fmt(Number(value || 0))}
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <div className="card p-4 sm:p-6 lg:col-span-2">
            <h3 className="font-display text-lg text-ink mb-2">Monthly funding</h3>
            <p className="text-sm text-ink-muted mb-4">Trends over the last reporting periods.</p>
            <div className="h-72 sm:h-80">
              {monthly.length === 0 ? (
                <div className="h-full grid place-items-center text-sm text-ink-muted">
                  No data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly}>
                    <XAxis dataKey="name" stroke="#6b574a" fontSize={11} />
                    <YAxis stroke="#6b574a" fontSize={11} tickFormatter={(v) => compactNumber(v)} />
                    <Tooltip
                      formatter={(v: number) => currency(v)}
                      contentStyle={{
                        background: "#fdfaf4",
                        border: "1px solid #f3e4bf",
                        borderRadius: 12,
                      }}
                    />
                    <Bar dataKey="amount" fill="#b45a3c" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <h3 className="font-display text-lg text-ink mb-2">Sources</h3>
            <p className="text-sm text-ink-muted mb-4">Funding split by contribution type.</p>
            <div className="h-72">
              {byType.length === 0 ? (
                <div className="h-full grid place-items-center text-sm text-ink-muted">No data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byType} dataKey="value" nameKey="name" outerRadius="75%">
                      {byType.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => currency(v)} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Recent contributions */}
        <section>
          <h2 className="font-display text-xl sm:text-2xl text-ink mb-4">Recent contributions</h2>
          {lLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (list?.items?.length ?? 0) === 0 ? (
            <EmptyState
              title="No contributions recorded"
              description="As contributions come in, they'll appear here for full public visibility."
            />
          ) : (
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-cream-100 text-ink text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Contributor</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Project</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {list!.items.map((c) => (
                      <tr key={c._id} className="hover:bg-cream-50/50 transition">
                        <td className="px-4 py-3">
                          {c.isAnonymous ? (
                            <span className="text-ink-muted italic">Anonymous</span>
                          ) : (
                            <span className="font-medium text-ink">{c.contributorName}</span>
                          )}
                          {c.purpose && (
                            <div className="text-xs text-ink-muted mt-0.5 line-clamp-1">
                              {c.purpose}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="info">{TYPE_LABELS[c.type] ?? c.type}</Badge>
                        </td>
                        <td className="px-4 py-3 text-ink-muted">
                          {typeof c.project === "object" && c.project ? c.project.title : "—"}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">
                          {c.amount > 0 ? currency(c.amount, c.currency) : c.inKindDescription ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                          {new Date(c.date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
