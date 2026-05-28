import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { Role } from "../constants/roles";

export interface JwtAccessPayload {
  sub: string; // user id
  role: Role;
  email: string;
}

export interface JwtRefreshPayload {
  sub: string;
  tokenVersion: number;
}

export function signAccessToken(payload: JwtAccessPayload): string {
  const opts: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES as SignOptions["expiresIn"] };
  return jwt.sign(payload, env.JWT_SECRET, opts);
}

export function signRefreshToken(payload: JwtRefreshPayload): string {
  const opts: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES as SignOptions["expiresIn"] };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, opts);
}

export function verifyAccessToken(token: string): JwtAccessPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtAccessPayload;
}

export function verifyRefreshToken(token: string): JwtRefreshPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtRefreshPayload;
}
