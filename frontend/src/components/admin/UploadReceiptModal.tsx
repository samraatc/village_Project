import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, ArrowRight, Save } from "lucide-react";
import toast from "react-hot-toast";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { FileUploader, type UploadedFile } from "@/components/ui/FileUploader";
import { AiExtractionPanel } from "@/components/admin/AiExtractionPanel";
import { aiApi, contributionsApi, type ExtractedContribution } from "@/api/endpoints";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  aiEnabled: boolean;
  aiProvider?: string;
}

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
  type: string;
  amount: number;
  currency: string;
  status: string;
  purpose?: string;
  notes?: string;
  date?: string;
  isAnonymous?: boolean;
  receipt: { url: string; publicId?: string } | null;
}

const blank: FormState = {
  contributorName: "",
  type: "donation",
  amount: 0,
  currency: "INR",
  status: "received",
  receipt: null,
};

export function UploadReceiptModal({ open, onClose, onSaved, aiEnabled, aiProvider }: Props) {
  const [form, setForm] = useState<FormState>(blank);
  const [file, setFile] = useState<UploadedFile | null>(null);

  // AI state — only fires when "Analyze" button is clicked
  const [aiData, setAiData] = useState<ExtractedContribution | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const reset = () => {
    setForm(blank);
    setFile(null);
    setAiData(null);
    setAiError(null);
    setAiLoading(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const runAi = async () => {
    if (!file) return;
    setAiData(null);
    setAiError(null);
    setAiLoading(true);
    try {
      const data = await aiApi.extractContribution({ url: file.url, mimetype: file.mimetype });
      setAiData(data);
    } catch (e) {
      setAiError(
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          (e as Error)?.message ??
          "Analysis failed"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const applyAi = () => {
    if (!aiData) return;
    setForm((prev) => ({
      ...prev,
      contributorName: aiData.contributorName ?? prev.contributorName,
      amount: aiData.amount ?? prev.amount,
      currency: aiData.currency ?? prev.currency,
      type: aiData.type ?? prev.type,
      purpose: aiData.purpose ?? prev.purpose,
      notes: aiData.notes ?? prev.notes,
      date: aiData.date ?? prev.date,
    }));
    setAiData(null);
    toast.success("Fields populated from AI");
  };

  const save = useMutation({
    mutationFn: () =>
      contributionsApi.create({
        ...form,
        date: form.date ? new Date(form.date).toISOString() : undefined,
        receipt: file ? { url: file.url, publicId: file.publicId } : undefined,
      } as never),
    onSuccess: () => {
      toast.success("Contribution recorded");
      onSaved?.();
      close();
    },
    onError: (e: { response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? "Save failed"),
  });

  return (
    <Modal
      open={open}
      onClose={close}
      title="Upload receipt"
      description={
        aiEnabled
          ? "Upload a receipt or document. Click Analyze to let AI extract the details, then review and save."
          : "Upload a receipt or document, then fill in the details and save."
      }
      size="xl"
    >
      <div className="space-y-5">
        {/* Step 1 — upload */}
        <div>
          <div className="text-sm font-medium text-ink mb-2">1. Upload receipt</div>
          <FileUploader
            value={file}
            onChange={(f) => {
              setFile(f);
              setAiData(null);
              setAiError(null);
              if (f) {
                setForm((p) => ({
                  ...p,
                  receipt: { url: f.url, publicId: f.publicId },
                }));
              } else {
                setForm((p) => ({ ...p, receipt: null }));
              }
            }}
          />
        </div>

        {/* Step 2 — analyze (only when AI is enabled & file is present) */}
        {file && aiEnabled && (
          <div>
            <div className="text-sm font-medium text-ink mb-2 flex items-center gap-2">
              2. Analyze with AI
              <span className="text-xxs text-ink-muted font-normal">
                · powered by {aiProvider}
              </span>
            </div>
            <Button
              variant="primary"
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={runAi}
              loading={aiLoading}
              disabled={aiLoading}
            >
              {aiLoading ? "Analyzing…" : aiData ? "Re-analyze receipt" : "Analyze receipt with AI"}
            </Button>
            <div className="mt-3">
              <AiExtractionPanel
                loading={aiLoading}
                data={aiData}
                error={aiError}
                onApply={applyAi}
                onDismiss={() => {
                  setAiData(null);
                  setAiError(null);
                }}
                onRetry={runAi}
              />
            </div>
          </div>
        )}

        {/* Step 3 — review/edit form */}
        <div>
          <div className="text-sm font-medium text-ink mb-3">
            {aiEnabled ? "3. Review & save" : "2. Fill in details"}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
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
                label="Date"
                type="date"
                value={form.date ?? ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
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
                required
              />
              <Select
                label="Status"
                options={STATUS_OPTS}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              />
            </div>
            <Input
              label="Purpose"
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
              <Button type="button" variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={save.isPending}
                leftIcon={<Save className="w-4 h-4" />}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Save contribution
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
}
