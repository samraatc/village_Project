import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { FileText, TrendingUp, Wallet } from "lucide-react";
import { transparencyApi, projectsApi, contributionsApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { currency } from "@/lib/cn";

export default function Transparency() {
  const { data: reports, isLoading } = useQuery({
    queryKey: ["transparency"],
    queryFn: () => transparencyApi.list({ limit: 24 }),
  });
  const { data: pStats } = useQuery({
    queryKey: ["projects", "stats"],
    queryFn: projectsApi.stats,
  });
  const { data: cStats } = useQuery({
    queryKey: ["contributions", "stats"],
    queryFn: () => contributionsApi.stats(),
  });

  const utilization =
    pStats?.totals.totalBudget && pStats.totals.totalBudget > 0
      ? Math.min(100, (pStats.totals.totalSpent / pStats.totals.totalBudget) * 100)
      : 0;

  return (
    <>
      <Seo
        title="Transparency reports"
        description="Public reports on funding, expenses, and accountability for our village."
      />
      <div className="container-page">
        <header className="mb-6 sm:mb-8">
          <h1 className="section-title">Transparency reports</h1>
          <p className="section-sub">
            Audit-ready overviews of where our money comes from, where it goes, and what it builds.
          </p>
        </header>

        {/* Top-level numbers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <div className="card p-5 sm:p-6 lg:col-span-2">
            <h2 className="font-display text-lg text-ink mb-3">Budget utilization</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-ink-muted">Total budget</div>
                <div className="font-display text-2xl sm:text-3xl text-ink mt-1">
                  {currency(pStats?.totals.totalBudget ?? 0)}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-muted">Total spent</div>
                <div className="font-display text-2xl sm:text-3xl text-ink mt-1">
                  {currency(pStats?.totals.totalSpent ?? 0)}
                </div>
              </div>
            </div>
            <ProgressBar value={utilization} variant="warning" showLabel />
          </div>
          <div className="card p-5 sm:p-6">
            <h2 className="font-display text-lg text-ink mb-3">Funding received</h2>
            <div className="font-display text-2xl sm:text-3xl text-ink">
              {currency(cStats?.totals.total ?? 0)}
            </div>
            <p className="text-sm text-ink-muted mt-1">
              Across {cStats?.totals.count ?? 0} recorded contributions.
            </p>
            <Link
              to="/contributions"
              className="text-sm font-medium text-clay-700 hover:text-clay-800 mt-3 inline-flex items-center gap-1"
            >
              View contribution ledger →
            </Link>
          </div>
        </div>

        {/* Reports list */}
        <section>
          <h2 className="font-display text-xl sm:text-2xl text-ink mb-4">Published reports</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          ) : (reports?.items.length ?? 0) === 0 ? (
            <EmptyState
              icon={<FileText className="w-7 h-7" />}
              title="No reports published yet"
              description="Periodic transparency reports will be published here once available."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {reports!.items.map((r) => (
                <div key={r._id} className="card p-5">
                  <h3 className="font-display text-lg text-ink">{r.title}</h3>
                  <div className="text-xs text-ink-muted mt-1">
                    {new Date(r.period.from).toLocaleDateString()} —{" "}
                    {new Date(r.period.to).toLocaleDateString()}
                  </div>
                  {r.summary && <p className="text-sm text-ink-muted mt-2 line-clamp-3">{r.summary}</p>}
                  <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                    <div>
                      <span className="text-ink-muted inline-flex items-center gap-1">
                        <Wallet className="w-3 h-3" /> Funding
                      </span>
                      <div className="font-semibold text-ink">{currency(r.totalFunding)}</div>
                    </div>
                    <div>
                      <span className="text-ink-muted inline-flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Spent
                      </span>
                      <div className="font-semibold text-ink">{currency(r.totalSpent)}</div>
                    </div>
                  </div>
                  {r.documents.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {r.documents.map((d, i) => (
                        <a
                          key={i}
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs px-2.5 py-1 rounded-lg bg-cream-100 text-clay-700 hover:bg-cream-200"
                        >
                          {d.name}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
