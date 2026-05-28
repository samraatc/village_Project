import { Menu, LogOut, User as UserIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppDispatch } from "@/store";
import { toggleSidebar } from "@/store/slices/uiSlice";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function AdminTopbar() {
  const dispatch = useAppDispatch();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 h-16 lg:h-20 bg-cream-50/90 backdrop-blur-md border-b border-cream-200">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <button
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle sidebar"
          className="p-2 rounded-lg hover:bg-cream-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <details className="relative">
            <summary className="list-none cursor-pointer flex items-center gap-2 rounded-full bg-cream-100 hover:bg-cream-200 px-2.5 py-1.5 transition">
              <span className="w-7 h-7 rounded-full bg-clay-600 text-white grid place-items-center text-xs font-semibold">
                {user?.name?.[0]?.toUpperCase() ?? "U"}
              </span>
              <span className="text-sm font-medium text-ink hidden sm:inline max-w-[120px] truncate">
                {user?.name}
              </span>
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl card p-2 z-30">
              <div className="px-3 py-2">
                <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
                <p className="text-xs text-ink-muted truncate">{user?.email}</p>
                <p className="text-xxs uppercase tracking-wide text-clay-600 mt-1">{user?.role}</p>
              </div>
              <Link
                to="/account"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-cream-100"
              >
                <UserIcon className="w-4 h-4" /> My account
              </Link>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
