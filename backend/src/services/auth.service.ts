import { User, IUser } from "../models/User.model";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { ApiError } from "../utils/ApiError";
import { ROLES } from "../constants/roles";
import { env } from "../config/env";
import { LoginDTO, RegisterDTO } from "../validators/auth.validator";
import { Role } from "../constants/roles";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

function buildTokens(user: IUser): AuthTokens {
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, tokenVersion: user.tokenVersion });
  return { accessToken, refreshToken };
}

export const authService = {
  /**
   * Admin-only user creation. The created user is NOT logged in by this call
   * — the admin keeps their own session. Admins may optionally assign a role
   * (capped at their own privilege level by the controller).
   */
  async register(dto: RegisterDTO & { role?: Role }) {
    const existing = await User.findOne({ email: dto.email });
    if (existing) throw ApiError.conflict("Email already registered");

    const isBootstrap =
      !!env.BOOTSTRAP_SUPERADMIN_EMAIL &&
      env.BOOTSTRAP_SUPERADMIN_EMAIL.toLowerCase() === dto.email.toLowerCase();

    const user = await User.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      password: dto.password,
      role: isBootstrap ? ROLES.SUPER_ADMIN : dto.role ?? ROLES.USER,
      isVerified: isBootstrap || true,
    });

    return { user };
  },

  async login(dto: LoginDTO) {
    const user = await User.findOne({ email: dto.email }).select("+password");
    if (!user) throw ApiError.unauthorized("Invalid credentials");
    if (!user.isActive) throw ApiError.forbidden("Account is disabled");

    const ok = await user.comparePassword(dto.password);
    if (!ok) throw ApiError.unauthorized("Invalid credentials");

    user.lastLoginAt = new Date();
    await user.save();

    const tokens = buildTokens(user);
    return { user, tokens };
  },

  async refresh(refreshToken: string) {
    if (!refreshToken) throw ApiError.unauthorized("Missing refresh token");
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) throw ApiError.unauthorized("Invalid session");
    if (user.tokenVersion !== payload.tokenVersion) {
      throw ApiError.unauthorized("Session expired, please login again");
    }
    return buildTokens(user);
  },

  async logout(userId: string) {
    // Invalidate all refresh tokens by bumping tokenVersion
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
  },

  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound("User not found");
    return user;
  },

  async updateProfile(userId: string, patch: Record<string, unknown>) {
    const user = await User.findByIdAndUpdate(userId, patch, {
      new: true,
      runValidators: true,
    });
    if (!user) throw ApiError.notFound("User not found");
    return user;
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId).select("+password");
    if (!user) throw ApiError.notFound("User not found");
    const ok = await user.comparePassword(currentPassword);
    if (!ok) throw ApiError.unauthorized("Current password is incorrect");
    user.password = newPassword;
    user.tokenVersion += 1;
    await user.save();
  },
};
