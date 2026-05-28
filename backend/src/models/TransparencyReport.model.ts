import { Schema, model, Document, Model, Types } from "mongoose";
import { makeSlug } from "../utils/slug";

export interface ITransparencyReport extends Document {
  _id: string;
  title: string;
  slug: string;
  period: { from: Date; to: Date };
  summary?: string;
  totalFunding: number;
  totalSpent: number;
  breakdown: { category: string; amount: number; note?: string }[];
  highlights?: string[];
  documents: { url: string; publicId?: string; name: string }[];
  publishedBy: Types.ObjectId;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<ITransparencyReport>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    period: {
      from: { type: Date, required: true },
      to: { type: Date, required: true },
    },
    summary: { type: String, maxlength: 2000 },
    totalFunding: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    breakdown: [
      {
        category: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
        note: String,
      },
    ],
    highlights: [String],
    documents: [
      { url: { type: String, required: true }, publicId: String, name: { type: String, required: true } },
    ],
    publishedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isPublished: { type: Boolean, default: false, index: true },
    publishedAt: Date,
  },
  { timestamps: true }
);

reportSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = makeSlug(this.title) + "-" + Date.now().toString(36).slice(-5);
  }
  next();
});

export const TransparencyReport: Model<ITransparencyReport> = model<ITransparencyReport>(
  "TransparencyReport",
  reportSchema
);
