import { Router } from "express";
import { transparencyController } from "../controllers/transparency.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { transparencyReportSchema } from "../validators/misc.validator";
import { idParamSchema, slugParamSchema } from "../validators/project.validator";

const router = Router();

router.get("/", transparencyController.publicList);
router.get("/slug/:slug", validate({ params: slugParamSchema }), transparencyController.getBySlug);

router.get("/admin/all", authenticate, requireRole(ROLES.ADMIN), transparencyController.adminList);
router.post(
  "/",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ body: transparencyReportSchema }),
  transparencyController.create
);
router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema, body: transparencyReportSchema.partial() }),
  transparencyController.update
);
router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.SUPER_ADMIN),
  validate({ params: idParamSchema }),
  transparencyController.remove
);

export default router;
