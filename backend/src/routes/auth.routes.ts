import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { authLimiter } from "../middleware/rateLimit.middleware";
import { ROLES } from "../constants/roles";
import {
  loginSchema,
  registerSchema,
  updatePasswordSchema,
} from "../validators/auth.validator";

const router = Router();

router.post("/login", authLimiter, validate({ body: loginSchema }), authController.login);
router.post("/refresh", authLimiter, authController.refresh);
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.me);
router.patch("/me", authenticate, authController.updateMe);

// Account creation is admin-only (public registration is disabled by policy).
// Public users cannot self-register; admins create accounts via the User module.
router.post(
  "/register",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ body: registerSchema }),
  authController.register
);

router.post(
  "/change-password",
  authenticate,
  validate({ body: updatePasswordSchema }),
  authController.changePassword
);

export default router;
