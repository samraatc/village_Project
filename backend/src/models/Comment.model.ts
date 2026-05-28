import { Schema, model, Document, Model, Types } from "mongoose";
import { COMMENT_STATUS, CommentStatus } from "../constants/enums";

export interface IComment extends Document {
  _id: string;
  content: string;
  author: Types.ObjectId;
  project?: Types.ObjectId;
  blog?: Types.ObjectId;
  announcement?: Types.ObjectId;
  parent?: Types.ObjectId;
  status: CommentStatus;
  reportCount: number;
  likes: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    blog: { type: Schema.Types.ObjectId, ref: "Blog", index: true },
    announcement: { type: Schema.Types.ObjectId, ref: "Announcement", index: true },
    parent: { type: Schema.Types.ObjectId, ref: "Comment" },
    status: {
      type: String,
      enum: Object.values(COMMENT_STATUS),
      default: COMMENT_STATUS.PENDING,
      index: true,
    },
    reportCount: { type: Number, default: 0 },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const Comment: Model<IComment> = model<IComment>("Comment", commentSchema);
