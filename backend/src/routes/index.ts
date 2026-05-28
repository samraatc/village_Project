import { Router, Request, Response } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import projectRoutes from "./project.routes";
import contributionRoutes from "./contribution.routes";
import announcementRoutes from "./announcement.routes";
import blogRoutes from "./blog.routes";
import commentRoutes from "./comment.routes";
import updateRequestRoutes from "./updateRequest.routes";
import galleryRoutes from "./gallery.routes";
import transparencyRoutes from "./transparency.routes";
import settingsRoutes from "./settings.routes";
import analyticsRoutes from "./analytics.routes";
import uploadRoutes from "./upload.routes";
import aiRoutes from "./ai.routes";

const router = Router();

router.get("/health", (_req: Request, res: Response) =>
  res.json({
    success: true,
    message: "ok",
    data: { uptime: process.uptime(), timestamp: new Date().toISOString() },
  })
);

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/projects", projectRoutes);
router.use("/contributions", contributionRoutes);
router.use("/announcements", announcementRoutes);
router.use("/blogs", blogRoutes);
router.use("/comments", commentRoutes);
router.use("/update-requests", updateRequestRoutes);
router.use("/gallery", galleryRoutes);
router.use("/transparency", transparencyRoutes);
router.use("/settings", settingsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/uploads", uploadRoutes);
router.use("/ai", aiRoutes);

export default router;
