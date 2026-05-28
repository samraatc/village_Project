import { Schema, model, Document, Model } from "mongoose";

export interface IAnalyticsEvent extends Document {
  _id: string;
  type: "page_view" | "project_view" | "search" | "comment" | "contribution_view";
  resource?: string;
  resourceId?: string;
  query?: string;
  user?: string;
  ip?: string;
  userAgent?: string;
  referrer?: string;
  createdAt: Date;
}

const analyticsSchema = new Schema<IAnalyticsEvent>(
  {
    type: {
      type: String,
      enum: ["page_view", "project_view", "search", "comment", "contribution_view"],
      required: true,
      index: true,
    },
    resource: { type: String, index: true },
    resourceId: { type: String, index: true },
    query: String,
    user: String,
    ip: String,
    userAgent: String,
    referrer: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

analyticsSchema.index({ type: 1, createdAt: -1 });

export const AnalyticsEvent: Model<IAnalyticsEvent> = model<IAnalyticsEvent>(
  "AnalyticsEvent",
  analyticsSchema
);
