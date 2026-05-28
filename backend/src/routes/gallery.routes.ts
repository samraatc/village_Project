import { Router } from "express";
import { galleryController } from "../controllers/gallery.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { idParamSchema } from "../validators/project.validator";

const router = Router();

router.get("/", galleryController.publicList);

router.post("/", authenticate, requireRole(ROLES.EDITOR), galleryController.create);
router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ params: idParamSchema }),
  galleryController.update
);
router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  galleryController.remove
);

export default router;
