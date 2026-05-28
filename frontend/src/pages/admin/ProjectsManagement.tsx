import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, CheckCircle2, Search } from "lucide-react";
import toast from "react-hot-toast";
import { projectsApi } from "@/api/endpoints";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Pagination } from "@/components/ui/Pagination";
import { Modal } from "@/components/ui/Modal";
import { useDebounce } from "@/hooks/useDebounce";
import { Seo } from "@/components/ui/Seo";
import { currency } from "@/lib/cn";
import { Textarea } from "@/components/ui/Textarea";

const CATEGORY_OPTIONS = [
  { value: "road", label: "Road" },
  { value: "water", label: "Water" },
  { value: "school", label: "School" },
  { value: "health", label: "Health" },
  { value: "electricity", label: "Electricity" },
  { value: "agriculture", label: "Agriculture" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "other", label: "Other" },
];
const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "delayed", label: "Delayed" },
  { value: "cancelled", label: "Cancelled" },
];

interface ProjectForm {
  title: string;
  category: string;
  status: string;
  description: string;
  summary?: string;
  budget?: number;
  spent?: number;
  progress?: number;
  fundingSource?: string;
  isFeatured?: boolean;
  isPublic?: boolean;
}

export default function ProjectsManagement() {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectForm>({
    title: "",
    category: "road",
    status: "planned",
    description: "",
  });
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-projects", { debouncedSearch, status, page }],
    queryFn: () =>
      projectsApi.adminList({
        search: debouncedSearch || undefined,
        status: status || undefined,
        page,
        limit: 15,
      }),
  });

  const upsert = useMutation({
    mutationFn: (payload: ProjectForm) =>
      editingId ? projectsApi.update(editingId, payload as never) : projectsApi.create(payload as never),
    onSuccess: () => {
      toast.success(editingId ? "Project updated" : "Project created");
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      setModalOpen(false);
      setEditingId(null);
    },
    onError: () => toast.error("Operation failed"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => {
      toast.success("Project deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    },
  });

  const approve = useMutation({
    mutationFn: (id: string) => projectsApi.approve(id),
    onSuccess: () => {
      toast.success("Project approved");
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ title: "", category: "road", status: "planned", description: "" });
    setModalOpen(true);
  };

  const openEdit = (p: ProjectForm & { _id: string }) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      category: p.category,
      status: p.status,
      description: p.description,
      summary: p.summary,
      budget: p.budget,
      spent: p.spent,
      progress: p.progress,
      fundingSource: p.fundingSource,
      isFeatured: p.isFeatured,
      isPublic: p.isPublic,
    });
    setModalOpen(true);
  };

  return (
    <>
      <Seo title="Admin · Projects" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Projects</h1>
          <p className="text-sm text-ink-muted">Create, update, approve, and remove projects.</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          New project
        </Button>
      </header>

      <div className="card p-4 sm:p-5 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <Input
            placeholder="Search projects…"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            leftIcon={<Search className="w-4 h-4" />}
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
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-4">
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-cream-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium">Budget</th>
                  <th className="px-4 py-3 font-medium">Visibility</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {(data?.items ?? []).map((p) => (
                  <tr key={p._id} className="hover:bg-cream-50/50">
                    <td className="px-4 py-3">
                      <Link to={`/projects/${p.slug}`} className="font-medium text-ink hover:text-clay-700">
                        {p.title}
                      </Link>
                      <div className="text-xs text-ink-muted">{p.category}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 w-40"><ProgressBar value={p.progress} size="sm" /></td>
                    <td className="px-4 py-3 whitespace-nowrap">{currency(p.budget)}</td>
                    <td className="px-4 py-3">
                      {p.isPublic ? <Badge variant="success">Public</Badge> : <Badge variant="neutral">Private</Badge>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        {hasRole("admin") && !p.approvedAt && (
                          <button
                            onClick={() => approve.mutate(p._id)}
                            aria-label="Approve"
                            title="Approve"
                            className="p-1.5 rounded-lg hover:bg-sage-100 text-sage-700"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => openEdit(p as unknown as ProjectForm & { _id: string })}
                          aria-label="Edit"
                          title="Edit"
                          className="p-1.5 rounded-lg hover:bg-cream-100 text-ink"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {hasRole("admin") && (
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${p.title}"?`)) remove.mutate(p._id);
                            }}
                            aria-label="Delete"
                            title="Delete"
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
        )}
      </div>

      {data?.meta && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit project" : "New project"}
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
            label="Summary"
            value={form.summary ?? ""}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            hint="A short, one-line description shown on cards."
          />
          <Textarea
            label="Description"
            required
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category"
              options={CATEGORY_OPTIONS}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Select
              label="Status"
              options={STATUS_OPTIONS}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Budget"
              type="number"
              min={0}
              value={form.budget ?? ""}
              onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
            />
            <Input
              label="Spent"
              type="number"
              min={0}
              value={form.spent ?? ""}
              onChange={(e) => setForm({ ...form, spent: Number(e.target.value) })}
            />
            <Input
              label="Progress (%)"
              type="number"
              min={0}
              max={100}
              value={form.progress ?? ""}
              onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
            />
          </div>
          <Input
            label="Funding source"
            value={form.fundingSource ?? ""}
            onChange={(e) => setForm({ ...form, fundingSource: e.target.value })}
          />
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublic !== false}
                onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              />
              Public
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upsert.isPending}>
              {editingId ? "Save changes" : "Create project"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
