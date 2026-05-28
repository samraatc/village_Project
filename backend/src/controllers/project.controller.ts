import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { parsePagination } from "../utils/pagination";
import { projectService } from "../services/project.service";

export const projectController = {
  // Public listing — only public projects
  publicList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 12, sort: "-createdAt" });
    const { items, meta } = await projectService.list(
      {
        search: req.query.search as string | undefined,
        category: req.query.category as string | undefined,
        status: req.query.status as string | undefined,
        isFeatured: req.query.isFeatured === "true" ? true : undefined,
        tags: req.query.tags as string | undefined,
        isPublic: true,
      },
      pagination
    );
    ApiResponse.ok(res, items, "Projects", meta);
  }),

  // Admin listing — includes drafts/private
  adminList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const { items, meta } = await projectService.list(
      {
        search: req.query.search as string | undefined,
        category: req.query.category as string | undefined,
        status: req.query.status as string | undefined,
        isFeatured:
          req.query.isFeatured === "true"
            ? true
            : req.query.isFeatured === "false"
              ? false
              : undefined,
        tags: req.query.tags as string | undefined,
      },
      pagination
    );
    ApiResponse.ok(res, items, "Projects", meta);
  }),

  getBySlug: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.getBySlug(req.params.slug, true);
    ApiResponse.ok(res, project, "Project details");
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.getById(req.params.id);
    ApiResponse.ok(res, project, "Project details");
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.create(req.body, req.user!.id);
    ApiResponse.created(res, project, "Project created");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.update(req.params.id, req.body);
    ApiResponse.ok(res, project, "Project updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await projectService.remove(req.params.id);
    ApiResponse.ok(res, null, "Project deleted");
  }),

  approve: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.approve(req.params.id, req.user!.id);
    ApiResponse.ok(res, project, "Project approved");
  }),

  addUpdate: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.addUpdate(req.params.id, req.body, req.user!.id);
    ApiResponse.ok(res, project, "Update posted");
  }),

  stats: asyncHandler(async (_req: Request, res: Response) => {
    const stats = await projectService.stats();
    ApiResponse.ok(res, stats, "Project statistics");
  }),
};
