import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Pencil, ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { galleryApi, type GalleryItem } from "@/api/endpoints";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { FileUploader, type UploadedFile } from "@/components/ui/FileUploader";
import { Seo } from "@/components/ui/Seo";
import { useAuth } from "@/hooks/useAuth";

interface Form {
  title?: string;
  description?: string;
  album?: string;
  isPublished: boolean;
  tags?: string;
  file: UploadedFile | null;
}

export default function GalleryManagement() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({
    isPublished: true,
    file: null,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-gallery", page],
    queryFn: () => galleryApi.list({ page, limit: 24 }),
  });

  const upsert = useMutation({
    mutationFn: () => {
      if (!form.file) throw new Error("Please upload an image first.");
      const body: Partial<GalleryItem> = {
        title: form.title || undefined,
        description: form.description || undefined,
        album: form.album || undefined,
        isPublished: form.isPublished,
        tags: form.tags
          ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : undefined,
        url: form.file.url,
        publicId: form.file.publicId,
        type: "image",
      };
      return editingId ? galleryApi.update(editingId, body) : galleryApi.create(body);
    },
    onSuccess: () => {
      toast.success(editingId ? "Updated" : "Uploaded to gallery");
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      setOpen(false);
      setEditingId(null);
      setForm({ isPublished: true, file: null });
    },
    onError: (e: { message?: string; response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? e?.message ?? "Operation failed"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => galleryApi.remove(id),
    onSuccess: () => {
      toast.success("Removed");
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ isPublished: true, file: null });
    setOpen(true);
  };

  const openEdit = (g: GalleryItem) => {
    setEditingId(g._id);
    setForm({
      title: g.title,
      description: g.description,
      album: g.album,
      isPublished: g.isPublished,
      tags: g.tags?.join(", "),
      file: {
        url: g.url,
        publicId: g.publicId ?? "",
        mimetype: "image/*",
        originalName: g.title ?? g.url.split("/").pop(),
      },
    });
    setOpen(true);
  };

  return (
    <>
      <Seo title="Admin · Gallery" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Gallery</h1>
          <p className="text-sm text-ink-muted">
            Manage photos shown on the public Gallery page.
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          Upload media
        </Button>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full" />
          ))}
        </div>
      ) : (data?.items?.length ?? 0) === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-7 h-7" />}
          title="Gallery is empty"
          description="Upload images of projects, events, or community moments."
          action={
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
              Upload first media
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {data!.items.map((g) => (
              <div
                key={g._id}
                className="group relative aspect-square rounded-xl overflow-hidden bg-cream-100"
              >
                <img
                  src={g.url}
                  alt={g.title ?? "Gallery item"}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent opacity-0 group-hover:opacity-100 transition flex flex-col justify-end p-3">
                  <div className="text-xs text-white line-clamp-2 mb-2">
                    {g.title ?? "Untitled"}
                  </div>
                  <div className="flex items-center gap-1">
                    {!g.isPublished && <Badge variant="warning">Hidden</Badge>}
                    {g.album && <Badge variant="info">{g.album}</Badge>}
                    <div className="ml-auto flex gap-1">
                      <button
                        onClick={() => openEdit(g)}
                        aria-label="Edit"
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {hasRole("admin") && (
                        <button
                          onClick={() => confirm("Remove this item?") && remove.mutate(g._id)}
                          aria-label="Delete"
                          className="p-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {data?.meta && (
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
          )}
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit media" : "Upload media"}
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            upsert.mutate();
          }}
          className="space-y-4"
        >
          <FileUploader
            label="Image"
            value={form.file}
            onChange={(f) => setForm({ ...form, file: f })}
            accept=".png,.jpg,.jpeg,.webp,.gif"
            hint="Only images: JPG, PNG, WebP, GIF. Max 20 MB."
          />
          <Input
            label="Title (optional)"
            value={form.title ?? ""}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Textarea
            label="Description (optional)"
            rows={3}
            value={form.description ?? ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Album (optional)"
              placeholder="e.g. 'Independence Day 2026'"
              value={form.album ?? ""}
              onChange={(e) => setForm({ ...form, album: e.target.value })}
            />
            <Input
              label="Tags (comma-separated)"
              placeholder="event, road, community"
              value={form.tags ?? ""}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Show on public Gallery page
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upsert.isPending}>
              {editingId ? "Save changes" : "Upload to gallery"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
