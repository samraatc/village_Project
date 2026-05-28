import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, LogIn, LayoutDashboard, User as UserIcon, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/cn";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/contributions", label: "Contributions" },
  { to: "/announcements", label: "Announcements" },
  { to: "/transparency", label: "Transparency" },
  { to: "/blog", label: "Blog" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const { data: settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "bg-cream-50/85 backdrop-blur-md shadow-soft" : "bg-cream-50"
      )}
    >
      <div className="container flex items-center justify-between h-16 lg:h-20">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-warm shadow-soft grid place-items-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor" aria-hidden>
              <path d="M4 14 L12 4 L20 14 H17 V20 H7 V14 Z" />
            </svg>
          </span>
          <div className="hidden xs:block leading-tight">
            <div className="font-display font-semibold text-base lg:text-lg text-ink truncate max-w-[160px] lg:max-w-none">
              {settings?.villageName ?? "Village Portal"}
            </div>
            <div className="text-xxs text-ink-muted hidden md:block truncate max-w-[200px]">
              {settings?.villageTagline ?? "Transparency & Development"}
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition",
                  isActive ? "text-clay-700 bg-clay-50" : "text-ink-muted hover:text-ink hover:bg-cream-100"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              {hasRole("editor") && (
                <Link to="/admin">
                  <Button variant="outline" size="sm" leftIcon={<LayoutDashboard className="w-4 h-4" />}>
                    Admin
                  </Button>
                </Link>
              )}
              <details className="relative">
                <summary className="list-none cursor-pointer flex items-center gap-2 rounded-full bg-cream-100 hover:bg-cream-200 px-2.5 py-1.5 transition">
                  <span className="w-7 h-7 rounded-full bg-clay-600 text-white grid place-items-center text-xs font-semibold">
                    {user?.name?.[0]?.toUpperCase() ?? "U"}
                  </span>
                  <span className="text-sm font-medium text-ink hidden lg:inline max-w-[120px] truncate">
                    {user?.name}
                  </span>
                </summary>
                <div className="absolute right-0 mt-2 w-56 rounded-xl card p-2 z-50">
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
          ) : (
            <Link to="/login" className="hidden md:inline-flex">
              <Button variant="primary" size="sm" leftIcon={<LogIn className="w-4 h-4" />}>
                Sign in
              </Button>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="xl:hidden p-2 rounded-lg hover:bg-cream-100"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="xl:hidden border-t border-cream-200 bg-cream-50 overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <nav className="container py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "px-3 py-2.5 rounded-lg text-sm font-medium",
                      isActive ? "text-clay-700 bg-clay-50" : "text-ink hover:bg-cream-100"
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="container py-3 border-t border-cream-200 flex items-center justify-between">
              <ThemeToggle />
              {isAuthenticated ? (
                <div className="flex gap-2">
                  {hasRole("editor") && (
                    <Link to="/admin">
                      <Button size="sm" variant="outline">Admin</Button>
                    </Link>
                  )}
                  <Button size="sm" variant="danger" onClick={logout}>Sign out</Button>
                </div>
              ) : (
                <Link to="/login">
                  <Button size="sm" variant="primary">Sign in</Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
