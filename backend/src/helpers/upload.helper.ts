import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const allowedImage = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const allowedDoc = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => {
    const isImage = allowedImage.includes(file.mimetype);
    return {
      folder: env.CLOUDINARY_UPLOAD_FOLDER,
      resource_type: isImage ? "image" : "raw",
      allowed_formats: isImage ? ["jpg", "jpeg", "png", "webp", "gif"] : ["pdf", "doc", "docx"],
    } as Record<string, unknown>;
  },
});

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (allowedImage.includes(file.mimetype) || allowedDoc.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`));
  }
};

export const uploader = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
});
