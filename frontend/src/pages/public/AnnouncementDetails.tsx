import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import { announcementsApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function AnnouncementDetails() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["announcement", slug],
    queryFn: () => announcementsApi.bySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="container-page space-y-3 max-w-3xl">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container-page">
        <EmptyState
          title="Announcement not found"
          action={
            <Link to="/announcements">
              <Button variant="outline">Back to announcements</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <>
      <Seo
        title={data.title}
        description={data.content.replace(/<[^>]+>/g, "").slice(0, 160)}
        canonical={`/announcements/${data.slug}`}
        type="article"
      />
      <article className="container-page max-w-3xl">
        <Link
          to="/announcements"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-clay-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> All announcements
        </Link>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant={data.priority === "critical" ? "danger" : "info"}>{data.type}</Badge>
          {data.publishedAt && (
            <span className="text-xs text-ink-muted">
              {new Date(data.publishedAt).toLocaleString()}
            </span>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl text-ink leading-tight text-balance">
          {data.title}
        </h1>
        <div
          className="mt-6 prose prose-stone max-w-none text-ink whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: data.content }}
        />
        {data.attachments?.length > 0 && (
          <div className="mt-8 card p-4 sm:p-5">
            <h2 className="font-display text-lg text-ink mb-3">Attachments</h2>
            <ul className="space-y-2">
              {data.attachments.map((a, i) => (
                <li key={i}>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-clay-700 hover:text-clay-800"
                  >
                    <FileText className="w-4 h-4" /> {a.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </>
  );
}
