import { Router } from "express";
import { projectController } from "../controllers/project.controller";
import { authenticate, optionalAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import {
  createProjectSchema,
  updateProjectSchema,
  idParamSchema,
  slugParamSchema,
  projectUpdateSchema,
} from "../validators/project.validator";

const router = Router();

// Public
router.get("/", optionalAuth, projectController.publicList);
router.get("/stats", projectController.stats);
router.get("/slug/:slug", validate({ params: slugParamSchema }), projectController.getBySlug);
router.get("/:id", validate({ params: idParamSchema }), projectController.getById);

// Admin
router.get("/admin/all", authenticate, requireRole(ROLES.EDITOR), projectController.adminList);

router.post(
  "/",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: createProjectSchema }),
  projectController.create
);

router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ params: idParamSchema, body: updateProjectSchema }),
  projectController.update
);

router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  projectController.remove
);

router.post(
  "/:id/approve",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  projectController.approve
);

router.post(
  "/:id/updates",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ params: idParamSchema, body: projectUpdateSchema }),
  projectController.addUpdate
);

export default router;
