import { Schema, model, Document, Model, Types } from "mongoose";
import {
  UPDATE_REQUEST_STATUS,
  UpdateRequestStatus,
} from "../constants/enums";

export interface IUpdateRequest extends Document {
  _id: string;
  type: "correction" | "wrong_data" | "local_news" | "project_update" | "other";
  title: string;
  description: string;
  targetProject?: Types.ObjectId;
  submittedBy: Types.ObjectId;
  attachments?: { url: string; publicId?: string; name?: string }[];
  status: UpdateRequestStatus;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const updateRequestSchema = new Schema<IUpdateRequest>(
  {
    type: {
      type: String,
      enum: ["correction", "wrong_data", "local_news", "project_update", "other"],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 4000 },
    targetProject: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    attachments: [
      {
        url: { type: String, required: true },
        publicId: String,
        name: String,
      },
    ],
    status: {
      type: String,
      enum: Object.values(UPDATE_REQUEST_STATUS),
      default: UPDATE_REQUEST_STATUS.PENDING,
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    reviewNotes: String,
  },
  { timestamps: true }
);

export const UpdateRequest: Model<IUpdateRequest> = model<IUpdateRequest>(
  "UpdateRequest",
  updateRequestSchema
);
