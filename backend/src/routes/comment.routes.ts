import { Router } from "express";
import { commentController } from "../controllers/comment.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { commentSchema } from "../validators/misc.validator";
import { idParamSchema } from "../validators/project.validator";

const router = Router();

router.get("/", commentController.list);
router.post("/", authenticate, validate({ body: commentSchema }), commentController.create);
router.post(
  "/:id/like",
  authenticate,
  validate({ params: idParamSchema }),
  commentController.toggleLike
);
router.post("/:id/report", authenticate, validate({ params: idParamSchema }), commentController.report);

router.patch(
  "/:id/moderate",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  commentController.moderate
);
router.delete(
  "/:id",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate({ params: idParamSchema }),
  commentController.remove
);

export default router;
