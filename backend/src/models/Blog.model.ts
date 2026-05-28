import { Schema, model, Document, Model, Types } from "mongoose";
import { makeSlug } from "../utils/slug";

export interface IBlog extends Document {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: { url: string; publicId?: string };
  category?: string;
  tags: string[];
  author: Types.ObjectId;
  status: "draft" | "published" | "archived";
  publishedAt?: Date;
  views: number;
  readingMinutes?: number;
  seoTitle?: string;
  seoDescription?: string;
  facebookPostId?: string;
  facebookPermalink?: string;
  facebookPublishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const blogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 220, index: "text" },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    excerpt: { type: String, maxlength: 400 },
    content: { type: String, required: true, index: "text" },
    coverImage: { url: String, publicId: String },
    category: { type: String, index: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    publishedAt: Date,
    views: { type: Number, default: 0 },
    readingMinutes: Number,
    seoTitle: String,
    seoDescription: String,
    facebookPostId: { type: String, index: true },
    facebookPermalink: String,
    facebookPublishedAt: Date,
  },
  { timestamps: true }
);

blogSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = makeSlug(this.title) + "-" + Date.now().toString(36).slice(-5);
  }
  if (this.content && !this.readingMinutes) {
    const words = this.content.split(/\s+/).length;
    this.readingMinutes = Math.max(1, Math.round(words / 200));
  }
  next();
});

export const Blog: Model<IBlog> = model<IBlog>("Blog", blogSchema);
