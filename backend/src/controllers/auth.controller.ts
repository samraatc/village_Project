import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { authService } from "../services/auth.service";
import { env } from "../config/env";

const REFRESH_COOKIE = "vdmp_refresh";

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, { path: "/" });
}

export const authController = {
  // Admin-only: creates a new user account. The acting admin keeps their session.
  register: asyncHandler(async (req: Request, res: Response) => {
    const requestedRole = req.body.role as string | undefined;
    if (requestedRole && req.user) {
      const order: Record<string, number> = {
        user: 1,
        editor: 2,
        admin: 3,
        super_admin: 4,
      };
      if ((order[requestedRole] ?? 0) > (order[req.user.role] ?? 0)) {
        return ApiResponse.ok(res, null, "Cannot assign role higher than your own");
      }
    }
    const { user } = await authService.register(req.body);
    ApiResponse.created(res, { user }, "User account created");
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { user, tokens } = await authService.login(req.body);
    setRefreshCookie(res, tokens.refreshToken);
    ApiResponse.ok(res, { user, accessToken: tokens.accessToken }, "Login successful");
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const token = (req.cookies?.[REFRESH_COOKIE] as string) || req.body?.refreshToken;
    const tokens = await authService.refresh(token);
    setRefreshCookie(res, tokens.refreshToken);
    ApiResponse.ok(res, { accessToken: tokens.accessToken }, "Token refreshed");
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    if (req.user) await authService.logout(req.user.id);
    clearRefreshCookie(res);
    ApiResponse.ok(res, null, "Logged out");
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    ApiResponse.ok(res, user, "Current user");
  }),

  // PATCH /auth/me — self-service profile update (name, phone, avatar)
  updateMe: asyncHandler(async (req: Request, res: Response) => {
    const allowed: Record<string, unknown> = {};
    if (typeof req.body.name === "string") allowed.name = req.body.name.trim();
    if (typeof req.body.phone === "string") allowed.phone = req.body.phone.trim();
    if (req.body.avatar && typeof req.body.avatar.url === "string") allowed.avatar = req.body.avatar;
    const user = await authService.updateProfile(req.user!.id, allowed);
    ApiResponse.ok(res, user, "Profile updated");
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.changePassword(req.user!.id, req.body.currentPassword, req.body.newPassword);
    clearRefreshCookie(res);
    ApiResponse.ok(res, null, "Password changed. Please log in again.");
  }),
};
