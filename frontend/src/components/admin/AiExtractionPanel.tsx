import { Sparkles, Check, X, Loader2, AlertTriangle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { ExtractedContribution } from "@/api/endpoints";
import { currency } from "@/lib/cn";
import { cn } from "@/lib/cn";

interface Props {
  loading: boolean;
  data: ExtractedContribution | null;
  error: string | null;
  onApply: () => void;
  onDismiss: () => void;
  onRetry: () => void;
}

function confidenceLabel(c: number): { label: string; tone: "success" | "warning" | "danger" } {
  if (c >= 0.8) return { label: "High confidence", tone: "success" };
  if (c >= 0.5) return { label: "Moderate confidence", tone: "warning" };
  return { label: "Low confidence", tone: "danger" };
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 border-b border-cream-100 last:border-0">
      <span className="text-xs uppercase tracking-wide text-ink-muted">{k}</span>
      <span className="text-sm text-ink text-right break-words max-w-[60%]">
        {v ?? <span className="italic text-ink-muted">—</span>}
      </span>
    </div>
  );
}

export function AiExtractionPanel({
  loading,
  data,
  error,
  onApply,
  onDismiss,
  onRetry,
}: Props) {
  return (
    <AnimatePresence mode="wait">
      {(loading || data || error) && (
        <motion.div
          key="ai-panel"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "rounded-2xl border p-4 sm:p-5",
            error
              ? "border-red-200 bg-red-50"
              : "border-clay-200 bg-gradient-to-br from-clay-50 to-cream-50"
          )}
        >
          {loading && (
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-clay-100 text-clay-700 grid place-items-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </span>
              <div>
                <div className="font-medium text-ink text-sm">Analysing document…</div>
                <div className="text-xs text-ink-muted">
                  Extracting contributor, amount, date and purpose from your receipt.
                </div>
              </div>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-red-100 text-red-700 grid place-items-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-ink text-sm">Couldn't analyse the document</div>
                <div className="text-xs text-ink-muted mt-0.5">{error}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" leftIcon={<RefreshCw className="w-4 h-4" />} onClick={onRetry}>
                  Retry
                </Button>
                <Button size="sm" variant="ghost" leftIcon={<X className="w-4 h-4" />} onClick={onDismiss}>
                  Dismiss
                </Button>
              </div>
            </div>
          )}

          {data && !loading && !error && (() => {
            const conf = confidenceLabel(data.confidence);
            return (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-clay-600 text-white grid place-items-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="font-display text-base text-ink">AI extraction preview</h3>
                      <Badge variant={conf.tone}>{conf.label} · {(data.confidence * 100).toFixed(0)}%</Badge>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      Powered by {data.provider} · {data.model}. Review each field and click <strong>Apply</strong> to fill the form.
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white/60 border border-cream-200 p-3 sm:p-4">
                  <Row k="Contributor" v={data.contributorName} />
                  <Row
                    k="Amount"
                    v={
                      data.amount != null ? currency(data.amount, data.currency ?? "INR") : null
                    }
                  />
                  <Row k="Currency" v={data.currency?.toUpperCase()} />
                  <Row k="Date" v={data.date} />
                  <Row k="Type" v={data.type} />
                  <Row k="Purpose" v={data.purpose} />
                  {data.notes && <Row k="Notes" v={data.notes} />}
                </div>

                <div className="flex flex-wrap gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<X className="w-4 h-4" />}
                    onClick={onDismiss}
                  >
                    Dismiss
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<RefreshCw className="w-4 h-4" />}
                    onClick={onRetry}
                  >
                    Re-analyse
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Check className="w-4 h-4" />}
                    onClick={onApply}
                  >
                    Apply to form
                  </Button>
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
