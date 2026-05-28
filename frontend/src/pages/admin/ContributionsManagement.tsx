import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { contributionsApi, aiApi } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { Textarea } from "@/components/ui/Textarea";
import { UploadReceiptModal } from "@/components/admin/UploadReceiptModal";
import { ImportExcelModal } from "@/components/admin/ImportExcelModal";
import { Seo } from "@/components/ui/Seo";
import { currency } from "@/lib/cn";
import { useAuth } from "@/hooks/useAuth";

const TYPE_OPTS = [
  { value: "government", label: "Government" },
  { value: "ngo", label: "NGO" },
  { value: "donation", label: "Donation" },
  { value: "volunteer", label: "Volunteer" },
  { value: "community", label: "Community" },
  { value: "other", label: "Other" },
];
const STATUS_OPTS = [
  { value: "pending", label: "Pending" },
  { value: "received", label: "Received" },
  { value: "rejected", label: "Rejected" },
];

interface FormState {
  contributorName: string;
  contributorEmail?: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  purpose?: string;
  notes?: string;
  isAnonymous?: boolean;
}

const blankForm: FormState = {
  contributorName: "",
  type: "donation",
  amount: 0,
  currency: "INR",
  status: "received",
};

export default function ContributionsManagement() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [type, setType] = useState("");

  // Three independent flows
  const [manualOpen, setManualOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(blankForm);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const { data: aiStatus } = useQuery({
    queryKey: ["ai", "status"],
    queryFn: aiApi.status,
    staleTime: 5 * 60_000,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-contributions", { type, page }],
    queryFn: () => contributionsApi.list({ type: type || undefined, page, limit: 20 }),
  });

  const upsert = useMutation({
    mutationFn: (payload: FormState) =>
      editingId
        ? contributionsApi.update(editingId, payload as never)
        : contributionsApi.create(payload as never),
    onSuccess: () => {
      toast.success(editingId ? "Updated" : "Recorded");
      queryClient.invalidateQueries({ queryKey: ["admin-contributions"] });
      setManualOpen(false);
      setEditingId(null);
      setForm(blankForm);
    },
    onError: (e: { response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? "Operation failed"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => contributionsApi.remove(id),
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-contributions"] });
    },
  });

  const openManualCreate = () => {
    setEditingId(null);
    setForm(blankForm);
    setManualOpen(true);
  };

  return (
    <>
      <Seo title="Admin · Contributions" noIndex />
      <header className="flex flex-col gap-3 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-ink">Contributions</h1>
            <p className="text-sm text-ink-muted">
              Three ways to add: enter manually, upload a receipt, or import an Excel sheet.
            </p>
          </div>
        </div>

        {/* Three clearly separated entry-point buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={openManualCreate}
            className="card p-4 text-left hover:shadow-elevated transition group"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-clay-50 text-clay-700 grid place-items-center shrink-0 group-hover:scale-105 transition">
                <Plus className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-medium text-ink">Add manually</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  Type each field by hand — quickest for one-off entries.
                </div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setUploadOpen(true)}
            className="card p-4 text-left hover:shadow-elevated transition group"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-sage-100 text-sage-700 grid place-items-center shrink-0 group-hover:scale-105 transition">
                <Upload className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-medium text-ink flex items-center gap-2 flex-wrap">
                  Upload receipt
                  {aiStatus?.enabled && (
                    <Badge variant="info">
                      <Sparkles className="w-3 h-3 inline mr-0.5" />
                      AI
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  Image or PDF. Click <strong>Analyze</strong> to auto-extract details.
                </div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setImportOpen(true)}
            className="card p-4 text-left hover:shadow-elevated transition group"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-cream-200 text-cream-800 grid place-items-center shrink-0 group-hover:scale-105 transition">
                <FileSpreadsheet className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-medium text-ink">Import from Excel</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  Bulk-create up to 500 rows. Small amounts auto-default.
                </div>
              </div>
            </div>
          </button>
        </div>
      </header>

      <div className="card p-4 sm:p-5 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <Select
          placeholder="All types"
          options={TYPE_OPTS}
          value={type}
          onChange={(e) => {
            setPage(1);
            setType(e.target.value);
          }}
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-cream-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Contributor</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {(data?.items ?? []).map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {c.isAnonymous ? "Anonymous" : c.contributorName}
                      </div>
                      {c.purpose && <div className="text-xs text-ink-muted">{c.purpose}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{c.type}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          c.status === "received"
                            ? "success"
                            : c.status === "pending"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {c.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {currency(c.amount, c.currency)}
                    </td>
                    <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                      {new Date(c.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => {
                            setEditingId(c._id);
                            setForm({
                              contributorName: c.contributorName,
                              contributorEmail: c.contributorEmail,
                              type: c.type,
                              amount: c.amount,
                              currency: c.currency,
                              status: c.status,
                              purpose: c.purpose,
                              notes: c.notes,
                              isAnonymous: c.isAnonymous,
                            });
                            setManualOpen(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-cream-100"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {hasRole("admin") && (
                          <button
                            onClick={() => confirm("Delete?") && remove.mutate(c._id)}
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

      {/* MANUAL form — pure data entry, no upload */}
      <Modal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title={editingId ? "Edit contribution" : "Add manually"}
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            upsert.mutate(form);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contributor name"
              required
              value={form.contributorName}
              onChange={(e) => setForm({ ...form, contributorName: e.target.value })}
            />
            <Input
              label="Contributor email (optional)"
              type="email"
              value={form.contributorEmail ?? ""}
              onChange={(e) => setForm({ ...form, contributorEmail: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Type"
              options={TYPE_OPTS}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            />
            <Input
              label="Amount"
              type="number"
              min={0}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
            <Select
              label="Status"
              options={STATUS_OPTS}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
          </div>
          <Input
            label="Purpose (optional)"
            value={form.purpose ?? ""}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          />
          <Textarea
            label="Notes"
            value={form.notes ?? ""}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!form.isAnonymous}
              onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            />
            Anonymous contributor
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setManualOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upsert.isPending}>
              {editingId ? "Save" : "Record"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD receipt + AI analyze (only fires on button click) */}
      <UploadReceiptModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-contributions"] })}
        aiEnabled={!!aiStatus?.enabled}
        aiProvider={aiStatus?.provider}
      />

      {/* IMPORT from Excel — bulk threshold-aware */}
      <ImportExcelModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() =>
          queryClient.invalidateQueries({ queryKey: ["admin-contributions"] })
        }
      />
    </>
  );
}
