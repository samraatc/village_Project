import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  HandCoins,
  MessageSquare,
  Megaphone,
  Newspaper,
  Image as ImageIcon,
  Users,
  BarChart3,
  Inbox,
  FileText,
  Shield,
  Settings,
  X,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { setSidebarOpen } from "@/store/slices/uiSlice";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types";
import { cn } from "@/lib/cn";

interface Item {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  min: Role;
}

const items: Item[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, min: "editor" },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban, min: "editor" },
  { to: "/admin/contributions", label: "Contributions", icon: HandCoins, min: "editor" },
  { to: "/admin/comments", label: "Comments", icon: MessageSquare, min: "admin" },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone, min: "editor" },
  { to: "/admin/blog", label: "Blog", icon: Newspaper, min: "editor" },
  { to: "/admin/gallery", label: "Gallery", icon: ImageIcon, min: "editor" },
  { to: "/admin/users", label: "Users", icon: Users, min: "admin" },
  { to: "/admin/update-requests", label: "Update Requests", icon: Inbox, min: "admin" },
  { to: "/admin/transparency", label: "Transparency", icon: FileText, min: "admin" },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3, min: "admin" },
  { to: "/admin/roles", label: "Roles", icon: Shield, min: "super_admin" },
  { to: "/admin/settings", label: "Settings", icon: Settings, min: "super_admin" },
];

export function AdminSidebar() {
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const { hasRole } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={() => dispatch(setSidebarOpen(false))}
        className={cn(
          "fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden",
          sidebarOpen ? "block" : "hidden"
        )}
      />
      <aside
        aria-label="Admin navigation"
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-cream-50 border-r border-cream-200",
          "transition-transform duration-300 ease-out flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-16 lg:h-20 px-5 flex items-center justify-between border-b border-cream-200">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-gradient-warm grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-white" fill="currentColor" aria-hidden>
                <path d="M4 14 L12 4 L20 14 H17 V20 H7 V14 Z" />
              </svg>
            </span>
            <div className="leading-tight">
              <div className="font-display font-semibold">Admin</div>
              <div className="text-xxs text-ink-muted">Village Portal</div>
            </div>
          </Link>
          <button
            onClick={() => dispatch(setSidebarOpen(false))}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg hover:bg-cream-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {items
            .filter((i) => hasRole(i.min))
            .map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/admin"}
                onClick={() => dispatch(setSidebarOpen(false))}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition group",
                    isActive
                      ? "bg-clay-600 text-white shadow-soft"
                      : "text-ink-muted hover:bg-cream-100 hover:text-ink"
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
        </nav>

        <div className="px-5 py-4 border-t border-cream-200 text-xs text-ink-muted">
          <Link to="/" className="hover:text-clay-700">← Back to public site</Link>
        </div>
      </aside>
    </>
  );
}
