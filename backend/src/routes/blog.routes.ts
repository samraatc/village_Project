import { Router } from "express";
import { blogController } from "../controllers/blog.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { blogSchema } from "../validators/misc.validator";
import { idParamSchema, slugParamSchema } from "../validators/project.validator";

const router = Router();

router.get("/", blogController.publicList);
router.get("/slug/:slug", validate({ params: slugParamSchema }), blogController.getBySlug);

router.get("/admin/all", authenticate, requireRole(ROLES.EDITOR), blogController.adminList);
router.post(
  "/",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: blogSchema }),
  blogController.create
);
router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ params: idParamSchema, body: blogSchema.partial() }),
  blogController.update
);
router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  blogController.remove
);

export default router;
