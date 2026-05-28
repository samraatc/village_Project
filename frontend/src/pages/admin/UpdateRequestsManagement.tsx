import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { updateRequestsApi } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Seo } from "@/components/ui/Seo";

const STATUS_OPTS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function UpdateRequestsManagement() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-update-requests", { status, page }],
    queryFn: () => updateRequestsApi.list({ status, page, limit: 20 }),
  });

  const review = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes?: string }) =>
      updateRequestsApi.review(id, { status, reviewNotes: notes }),
    onSuccess: () => {
      toast.success("Reviewed");
      queryClient.invalidateQueries({ queryKey: ["admin-update-requests"] });
    },
  });

  return (
    <>
      <Seo title="Admin · Update requests" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Update requests</h1>
          <p className="text-sm text-ink-muted">Review and act on community-submitted updates.</p>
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
        <Skeleton className="h-64" />
      ) : (data?.items?.length ?? 0) === 0 ? (
        <EmptyState title="No update requests" description={`No ${status} requests right now.`} />
      ) : (
        <div className="space-y-3">
          {data!.items.map((r) => (
            <div key={r._id} className="card p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="info">{r.type.replace("_", " ")}</Badge>
                    <Badge
                      variant={
                        r.status === "approved"
                          ? "success"
                          : r.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {r.status}
                    </Badge>
                  </div>
                  <h3 className="font-display text-lg text-ink">{r.title}</h3>
                  <p className="text-sm text-ink-muted mt-1 whitespace-pre-line">{r.description}</p>
                  <div className="text-xs text-ink-muted mt-2">
                    Submitted by{" "}
                    {typeof r.submittedBy === "object" ? r.submittedBy.name : "User"} on{" "}
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                </div>
                {r.status === "pending" && (
                  <div className="flex gap-2 sm:flex-col sm:w-36">
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Check className="w-4 h-4" />}
                      onClick={() =>
                        review.mutate({ id: r._id, status: "approved" })
                      }
                      fullWidth
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<X className="w-4 h-4" />}
                      onClick={() =>
                        review.mutate({ id: r._id, status: "rejected" })
                      }
                      fullWidth
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
              {r.reviewNotes && (
                <div className="mt-3 text-xs text-ink-muted border-l-2 border-clay-300 pl-3">
                  Review note: {r.reviewNotes}
                </div>
              )}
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
