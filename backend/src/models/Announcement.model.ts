import { Schema, model, Document, Model, Types } from "mongoose";
import { ANNOUNCEMENT_TYPE, AnnouncementType } from "../constants/enums";
import { makeSlug } from "../utils/slug";

export interface IAnnouncement extends Document {
  _id: string;
  title: string;
  slug: string;
  content: string;
  type: AnnouncementType;
  priority: "low" | "normal" | "high" | "critical";
  isPinned: boolean;
  isPublished: boolean;
  publishedAt?: Date;
  expiresAt?: Date;
  coverImage?: { url: string; publicId?: string };
  attachments: { url: string; publicId?: string; name: string }[];
  author: Types.ObjectId;
  views: number;
  facebookPostId?: string;
  facebookPermalink?: string;
  facebookPublishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200, index: "text" },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    content: { type: String, required: true, index: "text" },
    type: {
      type: String,
      enum: Object.values(ANNOUNCEMENT_TYPE),
      default: ANNOUNCEMENT_TYPE.NOTICE,
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "normal", "high", "critical"],
      default: "normal",
      index: true,
    },
    isPinned: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now },
    expiresAt: Date,
    coverImage: { url: String, publicId: String },
    attachments: [
      { url: { type: String, required: true }, publicId: String, name: { type: String, required: true } },
    ],
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    views: { type: Number, default: 0 },
    facebookPostId: { type: String, index: true },
    facebookPermalink: String,
    facebookPublishedAt: Date,
  },
  { timestamps: true }
);

announcementSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = makeSlug(this.title) + "-" + Date.now().toString(36).slice(-5);
  }
  next();
});

export const Announcement: Model<IAnnouncement> = model<IAnnouncement>(
  "Announcement",
  announcementSchema
);
