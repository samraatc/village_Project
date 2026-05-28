import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { ROLES } from "../constants/roles";
import { uploader } from "../helpers/upload.helper";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";

const router = Router();

router.post(
  "/single",
  authenticate,
  requireRole(ROLES.EDITOR),
  uploader.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw ApiError.badRequest("No file uploaded");
    const f = req.file as Express.Multer.File & { path: string; filename: string };
    ApiResponse.created(
      res,
      {
        url: f.path,
        publicId: f.filename,
        size: f.size,
        mimetype: f.mimetype,
        originalName: f.originalname,
      },
      "Uploaded"
    );
  })
);

router.post(
  "/multiple",
  authenticate,
  requireRole(ROLES.EDITOR),
  uploader.array("files", 10),
  asyncHandler(async (req, res) => {
    const files = (req.files as Express.Multer.File[]) ?? [];
    if (files.length === 0) throw ApiError.badRequest("No files uploaded");
    const data = files.map((f) => ({
      url: (f as Express.Multer.File & { path: string }).path,
      publicId: (f as Express.Multer.File & { filename: string }).filename,
      size: f.size,
      mimetype: f.mimetype,
      originalName: f.originalname,
    }));
    ApiResponse.created(res, data, "Uploaded");
  })
);

export default router;
