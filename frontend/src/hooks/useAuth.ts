import { useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { authApi } from "@/api/endpoints";
import { apiClient } from "@/api/axios";
import { useAppDispatch, useAppSelector } from "@/store";
import { loginSuccess, logout, setAccessToken, setUser } from "@/store/slices/authSlice";
import type { Role, User } from "@/types";

// Module-level guard so we never bootstrap twice — even under React StrictMode's
// double-mount in dev, where component-scoped refs are re-initialised.
let bootstrapInFlight: Promise<void> | null = null;
let bootstrapDone = false;

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, accessToken, status } = useAppSelector((s) => s.auth);

  // Bootstrap user from refresh-token cookie on mount (once per page load).
  useEffect(() => {
    if (bootstrapDone || bootstrapInFlight) return;
    if (user) {
      bootstrapDone = true;
      return;
    }
    bootstrapInFlight = (async () => {
      try {
        // 1) Try to exchange the httpOnly refresh-token cookie for an access token.
        //    We hit refresh directly via apiClient so the response interceptor
        //    can't recurse: it's a normal POST and we ignore any 401.
        const refreshRes = await apiClient.post("/auth/refresh").catch(() => null);
        const at = refreshRes?.data?.data?.accessToken as string | undefined;
        if (!at) {
          dispatch(setUser(null));
          return;
        }
        // 2) Put the token in the store BEFORE calling /me so the axios
        //    request interceptor attaches it. (This was the source of the
        //    duplicate 401 you were seeing.)
        dispatch(setAccessToken(at));
        const me = await authApi.me();
        dispatch(loginSuccess({ user: me, accessToken: at }));
      } catch {
        dispatch(setUser(null));
      } finally {
        bootstrapDone = true;
        bootstrapInFlight = null;
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    user,
    accessToken,
    status,
    isAuthenticated: !!user,
    hasRole: (min: Role) => {
      if (!user) return false;
      const order: Record<Role, number> = {
        super_admin: 4,
        admin: 3,
        editor: 2,
        user: 1,
      };
      return order[user.role] >= order[min];
    },
    logout: async () => {
      try {
        await authApi.logout();
      } catch {
        /* ignore */
      } finally {
        dispatch(logout());
      }
    },
  };
}

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      dispatch(loginSuccess({ user: data.user, accessToken: data.accessToken }));
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
    },
    onError: (e: { response?: { data?: { message?: string } } }) => {
      toast.error(e?.response?.data?.message ?? "Login failed");
    },
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      dispatch(loginSuccess({ user: data.user, accessToken: data.accessToken }));
      toast.success("Account created. Welcome!");
    },
    onError: (e: { response?: { data?: { message?: string } } }) => {
      toast.error(e?.response?.data?.message ?? "Registration failed");
    },
  });
}

export function useMeQuery(enabled = true) {
  return useQuery<User>({
    queryKey: ["auth", "me"],
    queryFn: authApi.me,
    enabled,
    staleTime: 60_000,
  });
}
