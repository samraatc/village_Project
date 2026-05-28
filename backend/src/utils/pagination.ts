import { Request } from "express";

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
  sort: Record<string, 1 | -1>;
}

const MAX_LIMIT = 100;

export function parsePagination(req: Request, defaults: { limit?: number; sort?: string } = {}): PaginationOptions {
  const page = Math.max(1, Number(req.query.page) || 1);
  const rawLimit = Number(req.query.limit) || defaults.limit || 12;
  const limit = Math.min(MAX_LIMIT, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;

  const sortStr = String(req.query.sort ?? defaults.sort ?? "-createdAt");
  const sort: Record<string, 1 | -1> = {};
  sortStr.split(",").forEach((part) => {
    const trimmed = part.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("-")) sort[trimmed.slice(1)] = -1;
    else sort[trimmed] = 1;
  });

  return { page, limit, skip, sort };
}

export function buildMeta(total: number, opts: PaginationOptions) {
  return {
    page: opts.page,
    limit: opts.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / opts.limit)),
  };
}
