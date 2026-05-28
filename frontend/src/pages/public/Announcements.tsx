import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Megaphone, Pin } from "lucide-react";
import { announcementsApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";

const TYPE_OPTIONS = [
  { value: "notice", label: "Notices" },
  { value: "alert", label: "Alerts" },
  { value: "event", label: "Events" },
  { value: "news", label: "News" },
];

export default function Announcements() {
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["announcements", { type, page }],
    queryFn: () => announcementsApi.list({ type: type || undefined, page, limit: 9 }),
  });

  return (
    <>
      <Seo title="Announcements" description="Public notices, alerts, events, and news." />
      <div className="container-page">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="section-title">Announcements</h1>
            <p className="section-sub">Stay informed on notices, alerts, events, and news.</p>
          </div>
          <div className="w-full sm:w-56">
            <Select
              placeholder="All types"
              options={TYPE_OPTIONS}
              value={type}
              onChange={(e) => {
                setPage(1);
                setType(e.target.value);
              }}
            />
          </div>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-56" />
            ))}
          </div>
        ) : (data?.items?.length ?? 0) === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-7 h-7" />}
            title="No announcements yet"
            description="Check back soon for community updates."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {data!.items.map((a) => (
                <Link
                  key={a._id}
                  to={`/announcements/${a.slug}`}
                  className="card-hover p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        a.priority === "critical"
                          ? "danger"
                          : a.priority === "high"
                            ? "warning"
                            : "info"
                      }
                    >
                      {a.type}
                    </Badge>
                    {a.isPinned && (
                      <span className="inline-flex items-center gap-1 text-xs text-clay-700">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg text-ink line-clamp-2">{a.title}</h3>
                  <p className="text-sm text-ink-muted line-clamp-3">
                    {a.content.replace(/<[^>]+>/g, "")}
                  </p>
                  <div className="text-xs text-ink-muted mt-auto pt-1">
                    {a.publishedAt && new Date(a.publishedAt).toLocaleDateString()}
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={data!.meta.page} totalPages={data!.meta.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
