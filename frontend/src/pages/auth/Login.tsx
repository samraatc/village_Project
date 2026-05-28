import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LogIn, Mail, Lock } from "lucide-react";
import { useAuth, useLoginMutation } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/ui/Seo";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export default function Login() {
  const { isAuthenticated, hasRole, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const login = useLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // Reactively redirect once authenticated (covers both fresh logins and
  // returning users whose refresh-token bootstrap completes after mount).
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    if (from && from !== "/login") {
      navigate(from, { replace: true });
      return;
    }
    // Role-based default destination
    if (hasRole("editor")) navigate("/admin", { replace: true });
    else navigate("/", { replace: true });
  }, [isAuthenticated, user, location.state, navigate, hasRole]);

  const onSubmit = (values: FormValues) => login.mutate(values);

  return (
    <>
      <Seo title="Sign in" description="Sign in to your village portal account." />
      <div className="min-h-screen flex items-center justify-center bg-gradient-mesh dark:bg-ink px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center justify-center gap-2 mb-6">
            <span className="w-11 h-11 rounded-xl bg-gradient-warm grid place-items-center shadow-soft">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor" aria-hidden>
                <path d="M4 14 L12 4 L20 14 H17 V20 H7 V14 Z" />
              </svg>
            </span>
            <span className="font-display text-lg text-ink dark:text-cream-50">Village Portal</span>
          </Link>

          <div className="card p-6 sm:p-8">
            <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-cream-50 text-center">
              Welcome back
            </h1>
            <p className="text-sm text-ink-muted text-center mt-1">
              Sign in to your community account
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                autoComplete="email"
                {...register("email")}
                error={errors.email?.message}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                autoComplete="current-password"
                {...register("password")}
                error={errors.password?.message}
              />
              <Button
                type="submit"
                fullWidth
                loading={isSubmitting || login.isPending}
                rightIcon={<LogIn className="w-4 h-4" />}
              >
                Sign in
              </Button>
            </form>

            <p className="text-xs text-center text-ink-muted mt-6">
              Accounts are created by your administrator. Need access? Contact your village office.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
