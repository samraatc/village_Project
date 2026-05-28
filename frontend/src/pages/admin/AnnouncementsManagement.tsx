import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Pin } from "lucide-react";
import toast from "react-hot-toast";
import { announcementsApi } from "@/api/endpoints";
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

const TYPE_OPTS = [
  { value: "notice", label: "Notice" },
  { value: "alert", label: "Alert" },
  { value: "event", label: "Event" },
  { value: "news", label: "News" },
];
const PRIORITY_OPTS = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

interface Form {
  title: string;
  content: string;
  type: string;
  priority: string;
  isPinned?: boolean;
  isPublished?: boolean;
}

export default function AnnouncementsManagement() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({
    title: "",
    content: "",
    type: "notice",
    priority: "normal",
    isPublished: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-announcements", page],
    queryFn: () => announcementsApi.adminList({ page, limit: 20 }),
  });

  const upsert = useMutation({
    mutationFn: (payload: Form) =>
      editingId
        ? announcementsApi.update(editingId, payload as never)
        : announcementsApi.create(payload as never),
    onSuccess: () => {
      toast.success(editingId ? "Updated" : "Published");
      queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      setOpen(false);
      setEditingId(null);
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => announcementsApi.remove(id),
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ title: "", content: "", type: "notice", priority: "normal", isPublished: true });
    setOpen(true);
  };

  return (
    <>
      <Seo title="Admin · Announcements" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Announcements</h1>
          <p className="text-sm text-ink-muted">Publish notices, alerts, events, and news.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          New announcement
        </Button>
      </header>

      {isLoading ? (
        <Skeleton className="h-72" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.items ?? []).map((a) => (
            <div key={a._id} className="card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={a.priority === "critical" ? "danger" : "info"}>{a.type}</Badge>
                {a.isPinned && (
                  <Badge variant="warning">
                    <Pin className="w-3 h-3 inline mr-1" />Pinned
                  </Badge>
                )}
                {!a.isPublished && <Badge variant="neutral">Draft</Badge>}
              </div>
              <h3 className="font-display text-lg text-ink line-clamp-2">{a.title}</h3>
              <p className="text-sm text-ink-muted line-clamp-3">
                {a.content.replace(/<[^>]+>/g, "")}
              </p>
              <div className="flex justify-between items-center mt-auto pt-2">
                <span className="text-xs text-ink-muted">
                  {a.publishedAt && new Date(a.publishedAt).toLocaleDateString()}
                </span>
                <div className="inline-flex gap-1">
                  <button
                    onClick={() => {
                      setEditingId(a._id);
                      setForm({
                        title: a.title,
                        content: a.content,
                        type: a.type,
                        priority: a.priority,
                        isPinned: a.isPinned,
                        isPublished: a.isPublished,
                      });
                      setOpen(true);
                    }}
                    className="p-1.5 rounded-lg hover:bg-cream-100"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {hasRole("admin") && (
                    <button
                      onClick={() => confirm("Delete?") && remove.mutate(a._id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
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
        title={editingId ? "Edit announcement" : "New announcement"}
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
            <Select
              label="Type"
              options={TYPE_OPTS}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            />
            <Select
              label="Priority"
              options={PRIORITY_OPTS}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            />
          </div>
          <Textarea
            label="Content"
            required
            rows={6}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!form.isPinned}
                onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
              />
              Pin to top
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublished !== false}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upsert.isPending}>
              {editingId ? "Save" : "Publish"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
