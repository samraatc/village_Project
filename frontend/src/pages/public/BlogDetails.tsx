import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock } from "lucide-react";
import { blogApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function BlogDetails() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => blogApi.bySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="container-page space-y-3 max-w-3xl">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="container-page">
        <EmptyState
          title="Post not found"
          action={
            <Link to="/blog">
              <Button variant="outline">Back to blog</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const authorName = typeof data.author === "object" ? data.author.name : "Author";

  return (
    <>
      <Seo
        title={data.seoTitle ?? data.title}
        description={data.seoDescription ?? data.excerpt ?? data.content.slice(0, 160)}
        image={data.coverImage?.url}
        canonical={`/blog/${data.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: data.title,
          datePublished: data.publishedAt,
          author: { "@type": "Person", name: authorName },
          image: data.coverImage?.url,
        }}
      />
      <article className="container-page max-w-3xl">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-clay-700 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to blog
        </Link>
        {data.category && <Badge variant="info">{data.category}</Badge>}
        <h1 className="mt-3 font-display text-3xl sm:text-4xl text-ink leading-tight text-balance">
          {data.title}
        </h1>
        <div className="mt-3 flex items-center gap-3 text-sm text-ink-muted">
          <span>{authorName}</span>
          <span>•</span>
          <span>{data.publishedAt && new Date(data.publishedAt).toLocaleDateString()}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {data.readingMinutes ?? 3} min read
          </span>
        </div>
        {data.coverImage?.url && (
          <img
            src={data.coverImage.url}
            alt={data.title}
            loading="lazy"
            className="mt-6 w-full aspect-[16/9] object-cover rounded-2xl"
          />
        )}
        <div
          className="mt-6 prose prose-stone max-w-none text-ink whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: data.content }}
        />
        {data.tags?.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {data.tags.map((t) => (
              <Badge key={t} variant="neutral">#{t}</Badge>
            ))}
          </div>
        )}
      </article>
    </>
  );
}
