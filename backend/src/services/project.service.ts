import { FilterQuery, Types } from "mongoose";
import { Project, IProject } from "../models/Project.model";
import { ApiError } from "../utils/ApiError";
import { PaginationOptions, buildMeta } from "../utils/pagination";

interface ProjectListFilters {
  search?: string;
  category?: string;
  status?: string;
  isFeatured?: boolean;
  tags?: string;
  isPublic?: boolean;
}

export const projectService = {
  async list(filters: ProjectListFilters, pagination: PaginationOptions) {
    const q: FilterQuery<IProject> = {};
    if (filters.isPublic !== undefined) q.isPublic = filters.isPublic;
    if (filters.category) q.category = filters.category;
    if (filters.status) q.status = filters.status;
    if (filters.isFeatured !== undefined) q.isFeatured = filters.isFeatured;
    if (filters.tags) q.tags = { $in: filters.tags.split(",").map((s) => s.trim().toLowerCase()) };
    if (filters.search) q.$text = { $search: filters.search };

    const [items, total] = await Promise.all([
      Project.find(q).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      Project.countDocuments(q),
    ]);

    return { items, meta: buildMeta(total, pagination) };
  },

  async getById(id: string) {
    if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid project id");
    const project = await Project.findById(id)
      .populate("createdBy", "name email avatar")
      .populate("approvedBy", "name email");
    if (!project) throw ApiError.notFound("Project not found");
    return project;
  },

  async getBySlug(slug: string, increaseView = false) {
    const project = await Project.findOne({ slug })
      .populate("createdBy", "name email avatar")
      .populate("updates.postedBy", "name email avatar");
    if (!project) throw ApiError.notFound("Project not found");
    if (increaseView) {
      await Project.updateOne({ _id: project._id }, { $inc: { views: 1 } });
    }
    return project;
  },

  async create(data: Partial<IProject>, userId: string) {
    const doc = await Project.create({ ...data, createdBy: userId });
    return doc;
  },

  async update(id: string, data: Partial<IProject>) {
    if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid id");
    const doc = await Project.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!doc) throw ApiError.notFound("Project not found");
    return doc;
  },

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid id");
    const doc = await Project.findByIdAndDelete(id);
    if (!doc) throw ApiError.notFound("Project not found");
    return doc;
  },

  async approve(id: string, approverId: string) {
    const doc = await Project.findByIdAndUpdate(
      id,
      { approvedBy: approverId, approvedAt: new Date(), isPublic: true },
      { new: true }
    );
    if (!doc) throw ApiError.notFound("Project not found");
    return doc;
  },

  async addUpdate(id: string, payload: { title: string; message: string }, userId: string) {
    const doc = await Project.findByIdAndUpdate(
      id,
      {
        $push: {
          updates: {
            title: payload.title,
            message: payload.message,
            postedBy: userId,
            postedAt: new Date(),
          },
        },
      },
      { new: true }
    );
    if (!doc) throw ApiError.notFound("Project not found");
    return doc;
  },

  async stats() {
    const [statusAgg, categoryAgg, fundingAgg] = await Promise.all([
      Project.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Project.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
      Project.aggregate([
        {
          $group: {
            _id: null,
            totalBudget: { $sum: "$budget" },
            totalSpent: { $sum: "$spent" },
            avgProgress: { $avg: "$progress" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);
    return {
      byStatus: statusAgg,
      byCategory: categoryAgg,
      totals: fundingAgg[0] ?? { totalBudget: 0, totalSpent: 0, avgProgress: 0, count: 0 },
    };
  },
};
