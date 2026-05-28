import { Router } from "express";
import { contributionController } from "../controllers/contribution.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import {
  createContributionSchema,
  updateContributionSchema,
  bulkContributionsSchema,
} from "../validators/contribution.validator";
import { idParamSchema } from "../validators/project.validator";

const router = Router();

// Public read-only — funding transparency
router.get("/", contributionController.list);
router.get("/stats", contributionController.stats);
router.get("/:id", validate({ params: idParamSchema }), contributionController.getById);

// Staff/admin write
router.post(
  "/",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: createContributionSchema }),
  contributionController.create
);

router.post(
  "/bulk",
  authenticate,
  requireRole(ROLES.EDITOR),
  validate({ body: bulkContributionsSchema }),
  contributionController.bulkCreate
);

router.patch(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema, body: updateContributionSchema }),
  contributionController.update
);

router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  contributionController.remove
);

export default router;
