import { Schema, model, Document, Model, Types } from "mongoose";
import {
  CONTRIBUTION_STATUS,
  CONTRIBUTION_TYPE,
  ContributionStatus,
  ContributionType,
} from "../constants/enums";

export interface IContribution extends Document {
  _id: string;
  contributorName: string;
  contributorEmail?: string;
  contributorPhone?: string;
  type: ContributionType;
  amount: number;
  currency: string;
  inKindDescription?: string; // for non-cash contributions
  purpose?: string;
  project?: Types.ObjectId;
  date: Date;
  status: ContributionStatus;
  receipt?: { url: string; publicId?: string };
  notes?: string;
  isAnonymous: boolean;
  recordedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const contributionSchema = new Schema<IContribution>(
  {
    contributorName: { type: String, required: true, trim: true, maxlength: 200 },
    contributorEmail: { type: String, lowercase: true, trim: true },
    contributorPhone: String,
    type: {
      type: String,
      enum: Object.values(CONTRIBUTION_TYPE),
      required: true,
      index: true,
    },
    amount: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "INR", uppercase: true, maxlength: 3 },
    inKindDescription: String,
    purpose: String,
    project: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    date: { type: Date, default: Date.now, index: true },
    status: {
      type: String,
      enum: Object.values(CONTRIBUTION_STATUS),
      default: CONTRIBUTION_STATUS.RECEIVED,
      index: true,
    },
    receipt: {
      url: String,
      publicId: String,
    },
    notes: String,
    isAnonymous: { type: Boolean, default: false },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

contributionSchema.index({ type: 1, status: 1, date: -1 });

export const Contribution: Model<IContribution> = model<IContribution>(
  "Contribution",
  contributionSchema
);
