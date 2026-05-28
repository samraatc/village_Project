import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Eye, Wallet } from "lucide-react";
import type { Project } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { currency, compactNumber } from "@/lib/cn";

const categoryLabels: Record<string, string> = {
  road: "Road",
  water: "Water Supply",
  school: "School",
  health: "Health",
  electricity: "Electricity",
  agriculture: "Agriculture",
  infrastructure: "Infrastructure",
  other: "Other",
};

export function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="card overflow-hidden flex flex-col h-full p-0"
    >
      <Link to={`/projects/${project.slug}`} className="block">
        <div className="aspect-video bg-cream-100 overflow-hidden relative">
          {project.coverImage?.url ? (
            <img
              src={project.coverImage.url}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-mesh grid place-items-center">
              <span className="font-display text-2xl text-clay-700/40">
                {project.title.charAt(0)}
              </span>
            </div>
          )}
          <div className="absolute top-3 left-3 flex gap-1.5">
            <StatusBadge status={project.status} />
            {project.isFeatured && <Badge variant="warning">Featured</Badge>}
          </div>
        </div>
      </Link>

      <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Badge variant="info">{categoryLabels[project.category] ?? project.category}</Badge>
          {project.location?.name && (
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3" /> {project.location.name}
            </span>
          )}
        </div>

        <Link to={`/projects/${project.slug}`}>
          <h3 className="font-display text-lg sm:text-xl text-ink leading-snug line-clamp-2 hover:text-clay-700 transition">
            {project.title}
          </h3>
        </Link>

        {project.summary && (
          <p className="text-sm text-ink-muted line-clamp-2">{project.summary}</p>
        )}

        <ProgressBar value={project.progress} />

        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5" /> {currency(project.budget)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> {compactNumber(project.views)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
