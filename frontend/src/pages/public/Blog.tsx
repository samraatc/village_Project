import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, Clock } from "lucide-react";
import { blogApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { Input } from "@/components/ui/Input";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { useDebounce } from "@/hooks/useDebounce";

export default function Blog() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading } = useQuery({
    queryKey: ["blogs", { search: debouncedSearch, page }],
    queryFn: () => blogApi.list({ search: debouncedSearch || undefined, page, limit: 9 }),
  });

  return (
    <>
      <Seo title="Blog" description="Village news, community stories, and development articles." />
      <div className="container-page">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="section-title">Village blog</h1>
            <p className="section-sub">News, stories, and articles from our community.</p>
          </div>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search articles…"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (data?.items.length ?? 0) === 0 ? (
          <EmptyState title="No posts yet" description="New stories are coming — check back soon." />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {data!.items.map((post) => (
                <Link
                  to={`/blog/${post.slug}`}
                  key={post._id}
                  className="card-hover p-0 overflow-hidden flex flex-col"
                >
                  <div className="aspect-video bg-cream-100">
                    {post.coverImage?.url ? (
                      <img
                        src={post.coverImage.url}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-mesh" />
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-2">
                    {post.category && (
                      <span className="text-xs uppercase tracking-wide text-clay-600 font-medium">
                        {post.category}
                      </span>
                    )}
                    <h3 className="font-display text-lg text-ink line-clamp-2">{post.title}</h3>
                    {post.excerpt && (
                      <p className="text-sm text-ink-muted line-clamp-3">{post.excerpt}</p>
                    )}
                    <div className="mt-auto pt-2 text-xs text-ink-muted flex items-center justify-between">
                      <span>
                        {post.publishedAt && new Date(post.publishedAt).toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {post.readingMinutes ?? 3} min
                      </span>
                    </div>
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
