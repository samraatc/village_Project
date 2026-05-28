import { useRef, useState, DragEvent } from "react";
import { Upload, X, FileText, Image as ImageIcon, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { uploadsApi } from "@/api/endpoints";
import { cn } from "@/lib/cn";

export interface UploadedFile {
  url: string;
  publicId: string;
  size?: number;
  mimetype?: string;
  originalName?: string;
}

interface Props {
  value?: UploadedFile | null;
  onChange: (file: UploadedFile | null) => void;
  /** Comma-separated `accept` attribute. Videos are blocked by default. */
  accept?: string;
  /** Max size in MB. Defaults to 20 (matches backend Multer limit). */
  maxSizeMb?: number;
  label?: string;
  hint?: string;
}

const DEFAULT_ACCEPT = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx";

function isVideo(file: File) {
  return file.type.startsWith("video/");
}

function humanSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n >= 10 ? 0 : 1)} ${units[i]}`;
}

export function FileUploader({
  value,
  onChange,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = 20,
  label = "Attach file",
  hint = "Images (JPG, PNG, WebP, GIF) or documents (PDF, DOC, DOCX). Max 20 MB. Videos not allowed.",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    if (isVideo(file)) {
      toast.error("Videos are not allowed.");
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File exceeds ${maxSizeMb} MB limit.`);
      return;
    }
    try {
      setUploading(true);
      const data = await uploadsApi.single(file);
      onChange({
        url: data.url,
        publicId: data.publicId,
        size: file.size,
        mimetype: file.type,
        originalName: file.name,
      });
      toast.success("Uploaded");
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Upload failed";
      toast.error(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const isImage = value?.mimetype?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(value?.originalName ?? value?.url ?? "");

  return (
    <div className="w-full">
      {label && <span className="label">{label}</span>}

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-cream-200 bg-white p-3">
          <div className="w-12 h-12 rounded-lg bg-cream-100 grid place-items-center overflow-hidden shrink-0">
            {isImage ? (
              <img src={value.url} alt="" className="w-full h-full object-cover" />
            ) : (
              <FileText className="w-5 h-5 text-clay-600" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <a
              href={value.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-ink hover:text-clay-700 truncate block"
            >
              {value.originalName ?? value.url.split("/").pop()}
            </a>
            <div className="text-xs text-ink-muted">
              {value.size != null && humanSize(value.size)}
              {value.mimetype && ` · ${value.mimetype}`}
            </div>
          </div>
          <button
            type="button"
            aria-label="Remove attachment"
            onClick={() => onChange(null)}
            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) inputRef.current?.click();
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed cursor-pointer transition",
            dragOver
              ? "border-clay-500 bg-clay-50"
              : "border-cream-200 hover:border-clay-300 hover:bg-cream-50/50",
            uploading && "opacity-70 cursor-wait"
          )}
        >
          <span className="w-10 h-10 rounded-xl bg-clay-50 text-clay-600 grid place-items-center">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Upload className="w-5 h-5" />
            )}
          </span>
          <div className="text-sm font-medium text-ink">
            {uploading ? "Uploading…" : "Click or drag a file here"}
          </div>
          <div className="text-xs text-ink-muted text-center max-w-sm">{hint}</div>
          <div className="flex items-center gap-3 text-xxs text-ink-muted mt-1">
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="w-3 h-3" /> Images
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="w-3 h-3" /> Documents
            </span>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
    </div>
  );
}
