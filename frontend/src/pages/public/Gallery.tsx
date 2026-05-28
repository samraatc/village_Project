import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { X, ImageIcon } from "lucide-react";
import { apiClient } from "@/api/axios";
import type { ApiResponse } from "@/types";
import { Seo } from "@/components/ui/Seo";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";

interface GalleryItem {
  _id: string;
  title?: string;
  description?: string;
  url: string;
  type: "image" | "video";
  album?: string;
  createdAt: string;
}

export default function Gallery() {
  const [page, setPage] = useState(1);
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["gallery", page],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<GalleryItem[]>>("/gallery", {
        params: { page, limit: 24 },
      });
      return { items: res.data.data, meta: res.data.meta as { page: number; totalPages: number } };
    },
  });

  return (
    <>
      <Seo title="Gallery" description="Photos and videos from village projects and community events." />
      <div className="container-page">
        <header className="mb-6">
          <h1 className="section-title">Gallery</h1>
          <p className="section-sub">Photos and videos from our projects, events, and community life.</p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-full" />
            ))}
          </div>
        ) : (data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<ImageIcon className="w-7 h-7" />}
            title="No media yet"
            description="As we capture our journey, photos and videos will appear here."
          />
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {data!.items.map((item) => (
                <button
                  key={item._id}
                  onClick={() => setLightbox(item)}
                  className="group aspect-square overflow-hidden rounded-lg sm:rounded-xl bg-cream-100 relative"
                >
                  <img
                    src={item.url}
                    alt={item.title ?? "Gallery item"}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.title && (
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-ink/70 to-transparent opacity-0 group-hover:opacity-100 transition">
                      <span className="text-xs text-white line-clamp-2">{item.title}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
            <Pagination
              page={data!.meta.page}
              totalPages={data!.meta.totalPages}
              onChange={setPage}
            />
          </>
        )}

        <AnimatePresence>
          {lightbox && (
            <motion.div
              className="fixed inset-0 z-50 grid place-items-center bg-ink/80 backdrop-blur-sm p-4 sm:p-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightbox(null)}
            >
              <button
                onClick={() => setLightbox(null)}
                aria-label="Close"
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <motion.img
                src={lightbox.url}
                alt={lightbox.title ?? ""}
                className="max-h-[88vh] max-w-full rounded-xl"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
