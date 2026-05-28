import { Router } from "express";
import { settingsController } from "../controllers/settings.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { settingsSchema } from "../validators/misc.validator";

const router = Router();

router.get("/", settingsController.publicGet);
router.patch(
  "/",
  authenticate,
  requireRole(ROLES.SUPER_ADMIN),
  validate({ body: settingsSchema }),
  settingsController.update
);

export default router;
