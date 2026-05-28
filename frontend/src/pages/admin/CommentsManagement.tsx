import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, Trash2, Flag } from "lucide-react";
import toast from "react-hot-toast";
import { commentsApi } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Seo } from "@/components/ui/Seo";

const STATUS_OPTS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "flagged", label: "Flagged" },
];

export default function CommentsManagement() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-comments", { status, page }],
    queryFn: () => commentsApi.list({ status, page, limit: 20 }),
  });

  const moderate = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      commentsApi.moderate(id, { status }),
    onSuccess: () => {
      toast.success("Moderated");
      queryClient.invalidateQueries({ queryKey: ["admin-comments"] });
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => commentsApi.remove(id),
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-comments"] });
    },
  });

  return (
    <>
      <Seo title="Admin · Comments" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Comments moderation</h1>
          <p className="text-sm text-ink-muted">Approve, reject, or remove community comments.</p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            options={STATUS_OPTS}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          />
        </div>
      </header>

      {isLoading ? (
        <Skeleton className="h-72" />
      ) : (data?.items?.length ?? 0) === 0 ? (
        <EmptyState title="Nothing here" description={`No ${status} comments.`} />
      ) : (
        <div className="space-y-3">
          {data!.items.map((c) => (
            <div key={c._id} className="card p-4 flex flex-col sm:flex-row sm:items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-7 h-7 rounded-full bg-clay-100 text-clay-700 grid place-items-center text-xs font-semibold">
                    {typeof c.author === "object" ? c.author.name?.[0]?.toUpperCase() : "U"}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-ink">
                      {typeof c.author === "object" ? c.author.name : "User"}
                    </div>
                    <div className="text-xxs text-ink-muted">
                      {new Date(c.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <Badge
                    variant={
                      c.status === "approved"
                        ? "success"
                        : c.status === "flagged"
                          ? "danger"
                          : c.status === "rejected"
                            ? "neutral"
                            : "warning"
                    }
                    className="ml-auto"
                  >
                    {c.status}
                  </Badge>
                </div>
                <p className="text-sm text-ink whitespace-pre-line">{c.content}</p>
                {c.reportCount > 0 && (
                  <div className="text-xs text-red-600 inline-flex items-center gap-1 mt-2">
                    <Flag className="w-3 h-3" /> {c.reportCount} report{c.reportCount > 1 && "s"}
                  </div>
                )}
              </div>
              <div className="flex sm:flex-col gap-2 sm:w-32">
                {c.status !== "approved" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Check className="w-4 h-4" />}
                    onClick={() => moderate.mutate({ id: c._id, status: "approved" })}
                    fullWidth
                  >
                    Approve
                  </Button>
                )}
                {c.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<X className="w-4 h-4" />}
                    onClick={() => moderate.mutate({ id: c._id, status: "rejected" })}
                    fullWidth
                  >
                    Reject
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  onClick={() => confirm("Delete this comment?") && remove.mutate(c._id)}
                  fullWidth
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.meta && (
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
      )}
    </>
  );
}
