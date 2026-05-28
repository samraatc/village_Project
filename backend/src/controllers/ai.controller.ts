import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { aiExtractService } from "../services/aiExtract.service";

export const extractContributionSchema = z.object({
  url: z.string().url("A valid file URL is required"),
  mimetype: z.string().optional().default(""),
});

export const aiController = {
  status: asyncHandler(async (_req: Request, res: Response) => {
    ApiResponse.ok(res, aiExtractService.providerInfo(), "AI provider status");
  }),

  extractContribution: asyncHandler(async (req: Request, res: Response) => {
    const data = await aiExtractService.extractContribution(req.body.url, req.body.mimetype);
    ApiResponse.ok(res, data, "Document analysed");
  }),
};
