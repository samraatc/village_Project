import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validate } from "../middleware/validate.middleware";
import { ROLES } from "../constants/roles";
import { idParamSchema } from "../validators/project.validator";
import { userUpdateSchema } from "../validators/misc.validator";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/", userController.list);
router.get("/:id", validate({ params: idParamSchema }), userController.getById);
router.patch(
  "/:id",
  validate({ params: idParamSchema, body: userUpdateSchema }),
  userController.update
);
router.delete("/:id", validate({ params: idParamSchema }), userController.remove);

export default router;
