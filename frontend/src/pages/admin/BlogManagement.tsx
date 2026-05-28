import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { blogApi } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { Seo } from "@/components/ui/Seo";
import { useAuth } from "@/hooks/useAuth";

interface Form {
  title: string;
  excerpt?: string;
  content: string;
  category?: string;
  status: "draft" | "published" | "archived";
  seoTitle?: string;
  seoDescription?: string;
}

export default function BlogManagement() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({ title: "", content: "", status: "draft" });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-blogs", page],
    queryFn: () => blogApi.adminList({ page, limit: 20 }),
  });

  const upsert = useMutation({
    mutationFn: (payload: Form) =>
      editingId ? blogApi.update(editingId, payload as never) : blogApi.create(payload as never),
    onSuccess: () => {
      toast.success(editingId ? "Updated" : "Created");
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      setOpen(false);
      setEditingId(null);
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => blogApi.remove(id),
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
  });

  return (
    <>
      <Seo title="Admin · Blog" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Blog</h1>
          <p className="text-sm text-ink-muted">Manage village news, stories, and articles.</p>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingId(null);
            setForm({ title: "", content: "", status: "draft" });
            setOpen(true);
          }}
        >
          New post
        </Button>
      </header>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-cream-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Views</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {(data?.items ?? []).map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-medium text-ink">{p.title}</td>
                    <td className="px-4 py-3 text-ink-muted">{p.category ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          p.status === "published" ? "success" : p.status === "draft" ? "warning" : "neutral"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{p.views}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => {
                            setEditingId(p._id);
                            setForm({
                              title: p.title,
                              excerpt: p.excerpt,
                              content: p.content,
                              category: p.category,
                              status: p.status,
                            });
                            setOpen(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-cream-100"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {hasRole("admin") && (
                          <button
                            onClick={() => confirm("Delete?") && remove.mutate(p._id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data?.meta && (
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit post" : "New post"}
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
          <Input
            label="Excerpt"
            value={form.excerpt ?? ""}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
          <Textarea
            label="Content"
            required
            rows={8}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Category"
              value={form.category ?? ""}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Select
              label="Status"
              options={[
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
                { value: "archived", label: "Archived" },
              ]}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Form["status"] })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="SEO title"
              value={form.seoTitle ?? ""}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
            <Input
              label="SEO description"
              value={form.seoDescription ?? ""}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            />
          </div>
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
