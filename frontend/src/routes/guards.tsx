import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, status } = useAuth();
  const location = useLocation();
  if (status === "idle" || status === "loading") {
    return (
      <div className="min-h-screen grid place-items-center p-8">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

export function RequireRole({ min, children }: { min: Role; children: ReactNode }) {
  const { isAuthenticated, hasRole, status } = useAuth();
  const location = useLocation();
  if (status === "idle" || status === "loading") {
    return (
      <div className="min-h-screen grid place-items-center p-8">
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!hasRole(min)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
