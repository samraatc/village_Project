import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { User as UserIcon, KeyRound, Palette, Save, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { authApi } from "@/api/endpoints";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useAppDispatch } from "@/store";
import { setUser } from "@/store/slices/authSlice";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Seo } from "@/components/ui/Seo";
import { Navigate, Link } from "react-router-dom";

export default function Account() {
  const { user, isAuthenticated, status, logout, hasRole } = useAuth();
  const dispatch = useAppDispatch();
  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState({ name: "", phone: "" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "", confirm: "" });

  useEffect(() => {
    if (user) setProfile({ name: user.name, phone: user.phone ?? "" });
  }, [user]);

  if (status === "idle" || status === "loading") return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const saveProfile = useMutation({
    mutationFn: () => authApi.updateMe(profile),
    onSuccess: (updated) => {
      dispatch(setUser(updated));
      toast.success("Profile updated");
    },
    onError: (e: { response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? "Could not update profile"),
  });

  const changePassword = useMutation({
    mutationFn: () =>
      authApi.changePassword({
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      }),
    onSuccess: () => {
      toast.success("Password changed — please sign in again.");
      setPwd({ currentPassword: "", newPassword: "", confirm: "" });
      setTimeout(() => logout(), 800);
    },
    onError: (e: { response?: { data?: { message?: string } } }) =>
      toast.error(e?.response?.data?.message ?? "Could not change password"),
  });

  return (
    <>
      <Seo title="My account" noIndex />

      <div className="container-page max-w-3xl">
        <header className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-warm grid place-items-center text-white text-xl font-semibold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl text-ink truncate">
              {user?.name}
            </h1>
            <div className="flex items-center gap-2 mt-1 text-sm text-ink-muted">
              <span className="truncate">{user?.email}</span>
              <Badge variant="info">{user?.role}</Badge>
            </div>
          </div>
          <div className="ml-auto hidden sm:flex gap-2">
            {hasRole("editor") && (
              <Link to="/admin">
                <Button variant="outline" size="sm">Admin panel</Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" leftIcon={<LogOut className="w-4 h-4" />} onClick={logout}>
              Sign out
            </Button>
          </div>
        </header>

        <div className="grid gap-6">
          {/* Profile */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-clay-50 text-clay-700 grid place-items-center">
                <UserIcon className="w-4 h-4" />
              </span>
              <h2 className="font-display text-lg text-ink">Profile</h2>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveProfile.mutate();
              }}
              className="space-y-4"
            >
              <Input
                label="Full name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
                minLength={2}
              />
              <Input
                label="Phone (optional)"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
              <Input label="Email (read-only)" value={user?.email ?? ""} readOnly disabled />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={saveProfile.isPending}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save profile
                </Button>
              </div>
            </form>
          </Card>

          {/* Appearance */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-sage-100 text-sage-700 grid place-items-center">
                <Palette className="w-4 h-4" />
              </span>
              <h2 className="font-display text-lg text-ink">Appearance</h2>
            </div>
            <p className="text-sm text-ink-muted mb-3">Choose how the portal looks for you.</p>
            <div className="flex flex-wrap gap-2">
              {(["light", "system", "dark"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTheme(t);
                    toast.success(`Theme: ${t}`);
                  }}
                  className={`px-4 py-2 rounded-xl border text-sm capitalize transition ${
                    theme === t
                      ? "border-clay-500 bg-clay-50 text-clay-700 shadow-soft"
                      : "border-cream-200 hover:bg-cream-50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Card>

          {/* Password */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-cream-200 text-cream-800 grid place-items-center">
                <KeyRound className="w-4 h-4" />
              </span>
              <h2 className="font-display text-lg text-ink">Change password</h2>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pwd.newPassword !== pwd.confirm) {
                  toast.error("Passwords do not match");
                  return;
                }
                if (pwd.newPassword.length < 8) {
                  toast.error("Password must be at least 8 characters");
                  return;
                }
                changePassword.mutate();
              }}
              className="space-y-4"
            >
              <Input
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
                value={pwd.currentPassword}
                onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={pwd.newPassword}
                  onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={pwd.confirm}
                  onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                />
              </div>
              <p className="text-xs text-ink-muted">
                You'll be signed out after a successful password change.
              </p>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="danger"
                  loading={changePassword.isPending}
                  leftIcon={<KeyRound className="w-4 h-4" />}
                >
                  Change password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
