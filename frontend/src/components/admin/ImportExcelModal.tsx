import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import {
  Upload,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { contributionsApi } from "@/api/endpoints";
import { useSettings } from "@/hooks/useSettings";
import { currency } from "@/lib/cn";

interface Props {
  open: boolean;
  onClose: () => void;
  onImported?: () => void;
}

/** Row shape we expect after parsing the spreadsheet. All keys are lower-cased. */
interface ParsedRow {
  contributorName?: string;
  contributorEmail?: string;
  contributorPhone?: string;
  type?: string;
  amount: number;
  currency?: string;
  purpose?: string;
  notes?: string;
  date?: string;
  isAnonymous?: boolean;
}

interface RowWithValidation extends ParsedRow {
  __issues: string[];
  __classification: "small" | "large";
}

const REQUIRED_COL = "amount";
const COLUMNS = [
  "contributorName",
  "contributorEmail",
  "contributorPhone",
  "type",
  "amount",
  "currency",
  "purpose",
  "notes",
  "date",
  "isAnonymous",
] as const;

function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    COLUMNS as unknown as string[],
    [
      "State Government",
      "",
      "",
      "government",
      1500000,
      "INR",
      "Road reconstruction grant",
      "Phase 1 — main road",
      "2026-04-12",
      false,
    ],
    [
      "Local community pool",
      "",
      "",
      "community",
      5000,
      "INR",
      "",
      "Small amount — defaults applied",
      "2026-04-15",
      false,
    ],
  ]);
  // Add a notes row at the top via a second sheet? Keep it simple — one sheet only.
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Contributions");
  XLSX.writeFile(wb, "contributions-import-template.xlsx");
}

function normaliseKey(k: string): string {
  return k
    .replace(/[\s_-]+/g, "")
    .toLowerCase();
}

const KEY_MAP: Record<string, keyof ParsedRow> = {
  contributorname: "contributorName",
  contributor: "contributorName",
  name: "contributorName",
  contributoremail: "contributorEmail",
  email: "contributorEmail",
  contributorphone: "contributorPhone",
  phone: "contributorPhone",
  type: "type",
  amount: "amount",
  value: "amount",
  currency: "currency",
  purpose: "purpose",
  description: "purpose",
  notes: "notes",
  note: "notes",
  date: "date",
  isanonymous: "isAnonymous",
  anonymous: "isAnonymous",
};

function parseSheet(file: File): Promise<ParsedRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array", cellDates: true });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        if (!sheet) throw new Error("Spreadsheet has no sheets");
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          defval: "",
          raw: false,
        });
        const rows: ParsedRow[] = json.map((raw) => {
          const out: ParsedRow = { amount: 0 };
          for (const [k, v] of Object.entries(raw)) {
            const mapped = KEY_MAP[normaliseKey(k)];
            if (!mapped) continue;
            if (mapped === "amount") {
              const n =
                typeof v === "number"
                  ? v
                  : parseFloat(String(v).replace(/[,\s₹$€£]/g, ""));
              out.amount = Number.isFinite(n) ? n : 0;
            } else if (mapped === "isAnonymous") {
              const s = String(v).toLowerCase().trim();
              out.isAnonymous = s === "true" || s === "yes" || s === "1";
            } else {
              const s = String(v).trim();
              if (s) (out as Record<string, unknown>)[mapped] = s;
            }
          }
          return out;
        });
        resolve(rows);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("Read error"));
    reader.readAsArrayBuffer(file);
  });
}

function validate(rows: ParsedRow[], threshold: number): RowWithValidation[] {
  const validTypes = new Set(["government", "ngo", "donation", "volunteer", "community", "other"]);
  return rows.map((r) => {
    const issues: string[] = [];
    const classification: "small" | "large" = (r.amount ?? 0) >= threshold ? "large" : "small";

    if (!Number.isFinite(r.amount) || r.amount < 0) issues.push("Amount must be ≥ 0");
    if (!r.contributorName && !r.isAnonymous) issues.push("Contributor name is required");
    if (r.type && !validTypes.has(r.type.toLowerCase())) {
      issues.push(`Invalid type "${r.type}"`);
    }
    if (classification === "large") {
      if (!r.type) issues.push("Type is required for large amounts");
      if (!r.purpose) issues.push("Purpose is required for large amounts");
    }

    return { ...r, __issues: issues, __classification: classification };
  });
}

export function ImportExcelModal({ open, onClose, onImported }: Props) {
  const { data: settings } = useSettings();
  const threshold = settings?.contributionLargeAmountThreshold ?? 10_000;
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<RowWithValidation[]>([]);
  const [filename, setFilename] = useState<string>("");
  const [parsing, setParsing] = useState(false);

  const reset = () => {
    setRows([]);
    setFilename("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFile = async (file: File) => {
    setParsing(true);
    try {
      const parsed = await parseSheet(file);
      if (parsed.length === 0) {
        toast.error("No rows found in the spreadsheet.");
        return;
      }
      setFilename(file.name);
      setRows(validate(parsed, threshold));
    } catch (e) {
      toast.error((e as Error)?.message ?? "Couldn't parse file");
    } finally {
      setParsing(false);
    }
  };

  const importMutation = useMutation({
    mutationFn: () => {
      const valid = rows.filter((r) => r.__issues.length === 0);
      const payload = valid.map((r) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { __issues, __classification, ...rest } = r;
        return rest;
      });
      return contributionsApi.bulkCreate(payload);
    },
    onSuccess: (summary) => {
      toast.success(`Imported ${summary.created} / ${summary.total} rows`);
      onImported?.();
      reset();
      onClose();
    },
    onError: (e: { response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? "Import failed"),
  });

  const validCount = rows.filter((r) => r.__issues.length === 0).length;
  const invalidCount = rows.length - validCount;

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Import contributions from Excel"
      description={`Threshold: amounts ≥ ${currency(threshold)} need full details. Smaller amounts auto-default to type=donation, status=received.`}
      size="xl"
    >
      <div className="space-y-4">
        {/* Step 1 — upload */}
        <div className="rounded-2xl border-2 border-dashed border-cream-200 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-sage-100 text-sage-700 grid place-items-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-medium text-ink">
                  {filename || "Choose an Excel file (.xlsx, .xls, .csv)"}
                </div>
                <div className="text-xs text-ink-muted">
                  Up to 500 rows. Required column: <code className="font-mono">amount</code>.
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={downloadTemplate}
              >
                Template
              </Button>
              <Button
                size="sm"
                leftIcon={
                  parsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />
                }
                onClick={() => inputRef.current?.click()}
                disabled={parsing}
              >
                {parsing ? "Parsing…" : rows.length ? "Replace file" : "Select file"}
              </Button>
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
        </div>

        {/* Step 2 — preview table */}
        {rows.length > 0 && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge variant="success">
                <CheckCircle2 className="w-3 h-3 inline mr-1" />
                {validCount} valid
              </Badge>
              {invalidCount > 0 && (
                <Badge variant="danger">
                  <XCircle className="w-3 h-3 inline mr-1" />
                  {invalidCount} need fixes
                </Badge>
              )}
              <span className="ml-auto text-xs text-ink-muted">
                Threshold: <strong className="text-ink">{currency(threshold)}</strong>
              </span>
            </div>

            <div className="rounded-xl border border-cream-200 overflow-hidden">
              <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-cream-100 text-left sticky top-0">
                    <tr>
                      <th className="px-3 py-2 font-medium">#</th>
                      <th className="px-3 py-2 font-medium">Contributor</th>
                      <th className="px-3 py-2 font-medium">Type</th>
                      <th className="px-3 py-2 font-medium text-right">Amount</th>
                      <th className="px-3 py-2 font-medium">Purpose</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {rows.map((r, i) => {
                      const ok = r.__issues.length === 0;
                      return (
                        <tr
                          key={i}
                          className={ok ? "" : "bg-red-50/40"}
                        >
                          <td className="px-3 py-2 text-ink-muted">{i + 1}</td>
                          <td className="px-3 py-2">
                            {r.isAnonymous ? (
                              <span className="italic text-ink-muted">Anonymous</span>
                            ) : (
                              r.contributorName ?? <span className="text-red-600">missing</span>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {r.type ? (
                              <Badge variant="info">{r.type}</Badge>
                            ) : r.__classification === "small" ? (
                              <Badge variant="neutral">donation (default)</Badge>
                            ) : (
                              <span className="text-red-600 text-xs">required</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right whitespace-nowrap">
                            {Number.isFinite(r.amount) ? currency(r.amount, r.currency ?? "INR") : "—"}
                            <div className="text-xxs text-ink-muted">
                              {r.__classification === "large" ? "large" : "small"}
                            </div>
                          </td>
                          <td className="px-3 py-2 max-w-[240px]">
                            {r.purpose ?? (
                              r.__classification === "large" ? (
                                <span className="text-red-600 text-xs">required</span>
                              ) : (
                                <span className="text-ink-muted">—</span>
                              )
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {ok ? (
                              <Badge variant="success">
                                <CheckCircle2 className="w-3 h-3 inline mr-1" />
                                Ready
                              </Badge>
                            ) : (
                              <div className="flex items-start gap-1 text-xs text-red-700">
                                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                <span>{r.__issues.join("; ")}</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={reset}>
                Clear
              </Button>
              <Button
                onClick={() => importMutation.mutate()}
                disabled={validCount === 0 || importMutation.isPending}
                loading={importMutation.isPending}
              >
                Import {validCount} valid row{validCount === 1 ? "" : "s"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
