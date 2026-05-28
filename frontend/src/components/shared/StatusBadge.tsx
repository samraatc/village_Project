import { Badge } from "@/components/ui/Badge";
import type { ProjectStatus } from "@/types";

const labels: Record<ProjectStatus, string> = {
  planned: "Planned",
  in_progress: "In Progress",
  completed: "Completed",
  delayed: "Delayed",
  cancelled: "Cancelled",
};

const variants: Record<ProjectStatus, "info" | "warning" | "success" | "danger" | "neutral"> = {
  planned: "info",
  in_progress: "warning",
  completed: "success",
  delayed: "danger",
  cancelled: "neutral",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
