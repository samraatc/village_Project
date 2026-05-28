import { Router } from "express";
import { aiController, extractContributionSchema } from "../controllers/ai.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";

const router = Router();

router.get("/status", authenticate, aiController.status);

router.post(
  "/extract-contribution",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: extractContributionSchema }),
  aiController.extractContribution
);

export default router;
