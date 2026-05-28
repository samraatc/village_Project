import { Router } from "express";
import { updateRequestController } from "../controllers/updateRequest.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { reviewUpdateRequestSchema, updateRequestSchema } from "../validators/misc.validator";
import { idParamSchema } from "../validators/project.validator";

const router = Router();

router.use(authenticate);

router.get("/mine", updateRequestController.mine);
router.post("/", validate({ body: updateRequestSchema }), updateRequestController.create);

router.get("/", requireRole(ROLES.EDITOR), updateRequestController.list);
router.patch(
  "/:id/review",
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema, body: reviewUpdateRequestSchema }),
  updateRequestController.review
);
router.delete(
  "/:id",
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  updateRequestController.remove
);

export default router;
