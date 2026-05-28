import { FilterQuery } from "mongoose";
import { Contribution, IContribution } from "../models/Contribution.model";
import { ApiError } from "../utils/ApiError";
import { PaginationOptions, buildMeta } from "../utils/pagination";
import { env } from "../config/env";
import {
  CONTRIBUTION_STATUS,
  CONTRIBUTION_TYPE,
} from "../constants/enums";

export interface BulkRowInput {
  contributorName?: string;
  contributorEmail?: string;
  contributorPhone?: string;
  type?: string;
  amount: number;
  currency?: string;
  purpose?: string;
  notes?: string;
  project?: string;
  date?: Date | string;
  isAnonymous?: boolean;
}

export interface BulkRowResult {
  index: number;
  ok: boolean;
  id?: string;
  error?: string;
  classification: "small" | "large";
}

export interface BulkSummary {
  total: number;
  created: number;
  failed: number;
  threshold: number;
  results: BulkRowResult[];
}

interface ListFilters {
  type?: string;
  status?: string;
  project?: string;
  from?: Date;
  to?: Date;
}

export const contributionService = {
  async list(filters: ListFilters, pagination: PaginationOptions) {
    const q: FilterQuery<IContribution> = {};
    if (filters.type) q.type = filters.type;
    if (filters.status) q.status = filters.status;
    if (filters.project) q.project = filters.project;
    if (filters.from || filters.to) {
      q.date = {};
      if (filters.from) (q.date as Record<string, Date>).$gte = filters.from;
      if (filters.to) (q.date as Record<string, Date>).$lte = filters.to;
    }

    const [items, total] = await Promise.all([
      Contribution.find(q)
        .populate("project", "title slug")
        .populate("recordedBy", "name email")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      Contribution.countDocuments(q),
    ]);
    return { items, meta: buildMeta(total, pagination) };
  },

  async getById(id: string) {
    const doc = await Contribution.findById(id)
      .populate("project", "title slug")
      .populate("recordedBy", "name email");
    if (!doc) throw ApiError.notFound("Contribution not found");
    return doc;
  },

  async create(data: Partial<IContribution>, userId: string) {
    return Contribution.create({ ...data, recordedBy: userId });
  },

  async update(id: string, data: Partial<IContribution>) {
    const doc = await Contribution.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!doc) throw ApiError.notFound("Contribution not found");
    return doc;
  },

  async remove(id: string) {
    const doc = await Contribution.findByIdAndDelete(id);
    if (!doc) throw ApiError.notFound("Contribution not found");
    return doc;
  },

  /**
   * Bulk-create contributions with threshold-aware validation.
   *
   *  • Small amounts (< threshold): contributorName is still required, but
   *    type defaults to "donation" and status to "received"; purpose and notes
   *    are optional.
   *  • Large amounts (>= threshold): contributorName, type, AND purpose must
   *    be supplied. Otherwise the row is rejected with a clear error so the
   *    admin can fix it in the spreadsheet.
   */
  async bulkCreate(rows: BulkRowInput[], userId: string): Promise<BulkSummary> {
    const threshold = env.CONTRIBUTION_LARGE_AMOUNT_THRESHOLD;
    const results: BulkRowResult[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const classification: "small" | "large" =
        row.amount >= threshold ? "large" : "small";

      try {
        if (!Number.isFinite(row.amount) || row.amount < 0) {
          throw new Error("Amount must be a non-negative number");
        }
        const contributorName = row.contributorName?.trim();
        if (!contributorName && !row.isAnonymous) {
          throw new Error("contributorName is required (or set isAnonymous=true)");
        }

        let type = row.type?.toLowerCase();
        let purpose = row.purpose?.trim();
        const notes = row.notes?.trim();

        if (classification === "large") {
          if (!type) {
            throw new Error(
              `Amounts >= ${threshold} require a type (government, ngo, donation, volunteer, community, other)`
            );
          }
          if (!purpose) {
            throw new Error(`Amounts >= ${threshold} require a purpose`);
          }
        } else {
          // Small amounts → apply sensible defaults so import is frictionless
          if (!type) type = CONTRIBUTION_TYPE.DONATION;
        }

        const created = await Contribution.create({
          contributorName: contributorName ?? "Anonymous",
          contributorEmail: row.contributorEmail,
          contributorPhone: row.contributorPhone,
          type,
          amount: row.amount,
          currency: row.currency ?? "INR",
          purpose,
          notes,
          project: row.project,
          date: row.date ? new Date(row.date) : new Date(),
          status: CONTRIBUTION_STATUS.RECEIVED,
          isAnonymous: !!row.isAnonymous,
          recordedBy: userId,
        });

        results.push({
          index: i,
          ok: true,
          id: created.id,
          classification,
        });
      } catch (e) {
        results.push({
          index: i,
          ok: false,
          error: (e as Error)?.message ?? "Unknown error",
          classification,
        });
      }
    }

    return {
      total: rows.length,
      created: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      threshold,
      results,
    };
  },

  async stats(opts: { from?: Date; to?: Date } = {}) {
    const match: FilterQuery<IContribution> = { status: "received" };
    if (opts.from || opts.to) {
      match.date = {};
      if (opts.from) (match.date as Record<string, Date>).$gte = opts.from;
      if (opts.to) (match.date as Record<string, Date>).$lte = opts.to;
    }
    const [totals, byType, monthly] = await Promise.all([
      Contribution.aggregate([
        { $match: match },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Contribution.aggregate([
        { $match: match },
        { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Contribution.aggregate([
        { $match: match },
        {
          $group: {
            _id: { year: { $year: "$date" }, month: { $month: "$date" } },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);
    return {
      totals: totals[0] ?? { total: 0, count: 0 },
      byType,
      monthly,
    };
  },
};
