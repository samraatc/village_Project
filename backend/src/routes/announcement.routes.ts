import { Router } from "express";
import { announcementController } from "../controllers/announcement.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { announcementSchema } from "../validators/misc.validator";
import { idParamSchema, slugParamSchema } from "../validators/project.validator";

const router = Router();

router.get("/", announcementController.publicList);
router.get("/slug/:slug", validate({ params: slugParamSchema }), announcementController.getBySlug);

router.get(
  "/admin/all",
  authenticate,
  requireRole(ROLES.EDITOR),
  announcementController.adminList
);
router.post(
  "/",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: announcementSchema }),
  announcementController.create
);
router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ params: idParamSchema, body: announcementSchema.partial() }),
  announcementController.update
);
router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  announcementController.remove
);

export default router;
