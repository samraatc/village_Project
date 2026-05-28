import { Schema, model, Document, Model, Types } from "mongoose";

export interface IGalleryItem extends Document {
  _id: string;
  title?: string;
  description?: string;
  url: string;
  publicId?: string;
  thumbnailUrl?: string;
  type: "image" | "video";
  album?: string;
  project?: Types.ObjectId;
  takenAt?: Date;
  uploadedBy: Types.ObjectId;
  isPublished: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IGalleryItem>(
  {
    title: { type: String, maxlength: 200 },
    description: { type: String, maxlength: 1000 },
    url: { type: String, required: true },
    publicId: String,
    thumbnailUrl: String,
    type: { type: String, enum: ["image", "video"], default: "image", index: true },
    album: { type: String, index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    takenAt: Date,
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    tags: [{ type: String, lowercase: true, trim: true }],
  },
  { timestamps: true }
);

export const Gallery: Model<IGalleryItem> = model<IGalleryItem>("Gallery", gallerySchema);
