import { Router } from "express";
import { analyticsController } from "../controllers/analytics.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { ROLES } from "../constants/roles";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/dashboard", analyticsController.dashboard);

export default router;
