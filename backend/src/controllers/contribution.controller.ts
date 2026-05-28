import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { parsePagination } from "../utils/pagination";
import { contributionService } from "../services/contribution.service";

export const contributionController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 12, sort: "-date" });
    const { items, meta } = await contributionService.list(
      {
        type: req.query.type as string | undefined,
        status: req.query.status as string | undefined,
        project: req.query.project as string | undefined,
        from: req.query.from ? new Date(req.query.from as string) : undefined,
        to: req.query.to ? new Date(req.query.to as string) : undefined,
      },
      pagination
    );
    ApiResponse.ok(res, items, "Contributions", meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const c = await contributionService.getById(req.params.id);
    ApiResponse.ok(res, c, "Contribution");
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const c = await contributionService.create(req.body, req.user!.id);
    ApiResponse.created(res, c, "Contribution recorded");
  }),

  /** Bulk import (Excel) — POST /contributions/bulk */
  bulkCreate: asyncHandler(async (req: Request, res: Response) => {
    const summary = await contributionService.bulkCreate(req.body.rows, req.user!.id);
    ApiResponse.created(
      res,
      summary,
      `Imported ${summary.created} of ${summary.total} rows (${summary.failed} failed)`
    );
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const c = await contributionService.update(req.params.id, req.body);
    ApiResponse.ok(res, c, "Contribution updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await contributionService.remove(req.params.id);
    ApiResponse.ok(res, null, "Contribution deleted");
  }),

  stats: asyncHandler(async (req: Request, res: Response) => {
    const stats = await contributionService.stats({
      from: req.query.from ? new Date(req.query.from as string) : undefined,
      to: req.query.to ? new Date(req.query.to as string) : undefined,
    });
    ApiResponse.ok(res, stats, "Contribution statistics");
  }),
};
