import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { transparencyApi } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Seo } from "@/components/ui/Seo";
import { useAuth } from "@/hooks/useAuth";
import { currency } from "@/lib/cn";

interface Form {
  title: string;
  period: { from: string; to: string };
  summary?: string;
  totalFunding?: number;
  totalSpent?: number;
  isPublished?: boolean;
}

export default function TransparencyManagement() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({
    title: "",
    period: { from: "", to: "" },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-transparency", page],
    queryFn: () => transparencyApi.adminList({ page, limit: 20 }),
  });

  const upsert = useMutation({
    mutationFn: (payload: Form) =>
      editingId
        ? transparencyApi.update(editingId, payload as never)
        : transparencyApi.create(payload as never),
    onSuccess: () => {
      toast.success(editingId ? "Updated" : "Created");
      queryClient.invalidateQueries({ queryKey: ["admin-transparency"] });
      setOpen(false);
      setEditingId(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => transparencyApi.remove(id),
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-transparency"] });
    },
  });

  return (
    <>
      <Seo title="Admin · Transparency reports" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Transparency reports</h1>
          <p className="text-sm text-ink-muted">Publish periodic financial and impact reports.</p>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingId(null);
            setForm({ title: "", period: { from: "", to: "" } });
            setOpen(true);
          }}
        >
          New report
        </Button>
      </header>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(data?.items ?? []).map((r) => (
            <div key={r._id} className="card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {r.isPublished ? (
                  <Badge variant="success">Published</Badge>
                ) : (
                  <Badge variant="warning">Draft</Badge>
                )}
              </div>
              <h3 className="font-display text-lg text-ink">{r.title}</h3>
              <div className="text-xs text-ink-muted">
                {new Date(r.period.from).toLocaleDateString()} —{" "}
                {new Date(r.period.to).toLocaleDateString()}
              </div>
              {r.summary && (
                <p className="text-sm text-ink-muted line-clamp-2">{r.summary}</p>
              )}
              <div className="text-sm text-ink mt-1">
                Funding {currency(r.totalFunding)} · Spent {currency(r.totalSpent)}
              </div>
              <div className="flex justify-end gap-1 mt-auto pt-2">
                <button
                  onClick={() => {
                    setEditingId(r._id);
                    setForm({
                      title: r.title,
                      period: {
                        from: r.period.from.slice(0, 10),
                        to: r.period.to.slice(0, 10),
                      },
                      summary: r.summary,
                      totalFunding: r.totalFunding,
                      totalSpent: r.totalSpent,
                      isPublished: r.isPublished,
                    });
                    setOpen(true);
                  }}
                  className="p-1.5 rounded-lg hover:bg-cream-100"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {hasRole("super_admin") && (
                  <button
                    onClick={() => confirm("Delete?") && remove.mutate(r._id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.meta && (
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit report" : "New report"}
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            upsert.mutate(form);
          }}
          className="space-y-4"
        >
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Period from"
              type="date"
              required
              value={form.period.from}
              onChange={(e) =>
                setForm({ ...form, period: { ...form.period, from: e.target.value } })
              }
            />
            <Input
              label="Period to"
              type="date"
              required
              value={form.period.to}
              onChange={(e) =>
                setForm({ ...form, period: { ...form.period, to: e.target.value } })
              }
            />
          </div>
          <Textarea
            label="Summary"
            rows={4}
            value={form.summary ?? ""}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Total funding"
              type="number"
              min={0}
              value={form.totalFunding ?? ""}
              onChange={(e) => setForm({ ...form, totalFunding: Number(e.target.value) })}
            />
            <Input
              label="Total spent"
              type="number"
              min={0}
              value={form.totalSpent ?? ""}
              onChange={(e) => setForm({ ...form, totalSpent: Number(e.target.value) })}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upsert.isPending}>
              {editingId ? "Save" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
