import { NextFunction, Request, Response } from "express";
import { Role, roleAtLeast } from "../constants/roles";
import { ApiError } from "../utils/ApiError";

/** Require user role to be at least `minRole`. */
export function requireRole(minRole: Role) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roleAtLeast(req.user.role, minRole)) {
      return next(ApiError.forbidden(`Requires role >= ${minRole}`));
    }
    return next();
  };
}

/** Require user role to be in the supplied set. */
export function requireAnyRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Requires role: ${roles.join(", ")}`));
    }
    return next();
  };
}
