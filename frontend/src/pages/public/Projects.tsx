import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { projectsApi } from "@/api/endpoints";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/ui/Seo";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { useDebounce } from "@/hooks/useDebounce";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "delayed", label: "Delayed" },
  { value: "cancelled", label: "Cancelled" },
];
const CATEGORY_OPTIONS = [
  { value: "road", label: "Roads" },
  { value: "water", label: "Water" },
  { value: "school", label: "Schools" },
  { value: "health", label: "Health" },
  { value: "electricity", label: "Electricity" },
  { value: "agriculture", label: "Agriculture" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "other", label: "Other" },
];

export default function Projects() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const filters = useMemo(
    () => ({
      page,
      limit: 12,
      search: debouncedSearch || undefined,
      status: status || undefined,
      category: category || undefined,
      sort,
    }),
    [page, debouncedSearch, status, category, sort]
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["projects", filters],
    queryFn: () => projectsApi.list(filters),
  });

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setCategory("");
    setSort("-createdAt");
    setPage(1);
  };
  const hasFilters = !!(search || status || category);

  return (
    <>
      <Seo
        title="Projects"
        description="Browse all development projects in the village — by status, category, and progress."
      />
      <div className="container-page">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h1 className="section-title">Development projects</h1>
            <p className="section-sub">
              {data?.meta?.total ?? 0} projects tracking budget, progress, and accountability.
            </p>
          </div>
        </header>

        {/* Filters */}
        <div className="card p-4 sm:p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search projects, descriptions, tags…"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                leftIcon={<Search className="w-4 h-4" />}
                aria-label="Search projects"
              />
            </div>
            <Select
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
            />
            <Select
              placeholder="All categories"
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
            />
            <Select
              options={[
                { value: "-createdAt", label: "Newest" },
                { value: "createdAt", label: "Oldest" },
                { value: "-views", label: "Most viewed" },
                { value: "-progress", label: "Highest progress" },
                { value: "-budget", label: "Largest budget" },
              ]}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            />
          </div>
          {hasFilters && (
            <div className="flex items-center gap-2 mt-3 text-sm">
              <SlidersHorizontal className="w-4 h-4 text-ink-muted" />
              <span className="text-ink-muted">Filters applied</span>
              <button
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1 text-clay-700 hover:text-clay-800"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            title="No projects found"
            description="Try adjusting your filters or check back later as new projects are added."
            action={hasFilters && <Button onClick={clearFilters}>Clear filters</Button>}
          />
        ) : (
          <>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 transition-opacity ${isFetching ? "opacity-70" : ""}`}
            >
              {data!.items.map((p) => (
                <ProjectCard key={p._id} project={p} />
              ))}
            </div>
            <Pagination
              page={data!.meta.page}
              totalPages={data!.meta.totalPages}
              onChange={setPage}
            />
          </>
        )}
      </div>
    </>
  );
}
