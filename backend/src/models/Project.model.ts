import { Schema, model, Document, Model, Types } from "mongoose";
import {
  PROJECT_CATEGORY,
  PROJECT_STATUS,
  ProjectCategory,
  ProjectStatus,
} from "../constants/enums";
import { makeSlug } from "../utils/slug";

export interface IMilestone {
  title: string;
  description?: string;
  dueDate?: Date;
  completedAt?: Date;
  status: "pending" | "completed";
}

export interface IProjectUpdate {
  title: string;
  message: string;
  postedBy: Types.ObjectId;
  postedAt: Date;
  images?: { url: string; publicId?: string }[];
}

export interface IMedia {
  url: string;
  publicId?: string;
  caption?: string;
}

export interface IProject extends Document {
  _id: string;
  title: string;
  slug: string;
  summary?: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  progress: number; // 0-100
  budget: number;
  spent: number;
  fundingSource?: string;
  startDate?: Date;
  endDate?: Date;
  expectedCompletionDate?: Date;
  location?: { name?: string; latitude?: number; longitude?: number };
  coverImage?: IMedia;
  gallery: IMedia[];
  documents: { url: string; publicId?: string; name: string; size?: number }[];
  milestones: IMilestone[];
  updates: IProjectUpdate[];
  views: number;
  isPublic: boolean;
  isFeatured: boolean;
  tags: string[];
  createdBy: Types.ObjectId;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
  {
    url: { type: String, required: true },
    publicId: String,
    caption: String,
  },
  { _id: false }
);

const milestoneSchema = new Schema<IMilestone>(
  {
    title: { type: String, required: true },
    description: String,
    dueDate: Date,
    completedAt: Date,
    status: { type: String, enum: ["pending", "completed"], default: "pending" },
  },
  { _id: true }
);

const updateSchema = new Schema<IProjectUpdate>(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postedAt: { type: Date, default: Date.now },
    images: [mediaSchema],
  },
  { _id: true }
);

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200, index: "text" },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    summary: { type: String, maxlength: 400 },
    description: { type: String, required: true, index: "text" },
    category: {
      type: String,
      enum: Object.values(PROJECT_CATEGORY),
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(PROJECT_STATUS),
      default: PROJECT_STATUS.PLANNED,
      index: true,
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    budget: { type: Number, default: 0, min: 0 },
    spent: { type: Number, default: 0, min: 0 },
    fundingSource: String,
    startDate: Date,
    endDate: Date,
    expectedCompletionDate: Date,
    location: {
      name: String,
      latitude: Number,
      longitude: Number,
    },
    coverImage: mediaSchema,
    gallery: [mediaSchema],
    documents: [
      {
        url: { type: String, required: true },
        publicId: String,
        name: { type: String, required: true },
        size: Number,
      },
    ],
    milestones: [milestoneSchema],
    updates: [updateSchema],
    views: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
  },
  { timestamps: true }
);

projectSchema.index({ status: 1, category: 1, createdAt: -1 });
projectSchema.index({ title: "text", description: "text", tags: "text" });

projectSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = makeSlug(this.title) + "-" + Date.now().toString(36).slice(-5);
  }
  next();
});

export const Project: Model<IProject> = model<IProject>("Project", projectSchema);
