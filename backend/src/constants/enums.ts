export const PROJECT_STATUS = {
  PLANNED: "planned",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  DELAYED: "delayed",
  CANCELLED: "cancelled",
} as const;
export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS];

export const PROJECT_CATEGORY = {
  ROAD: "road",
  WATER: "water",
  SCHOOL: "school",
  HEALTH: "health",
  ELECTRICITY: "electricity",
  AGRICULTURE: "agriculture",
  INFRASTRUCTURE: "infrastructure",
  OTHER: "other",
} as const;
export type ProjectCategory = (typeof PROJECT_CATEGORY)[keyof typeof PROJECT_CATEGORY];

export const CONTRIBUTION_TYPE = {
  GOVERNMENT: "government",
  NGO: "ngo",
  DONATION: "donation",
  VOLUNTEER: "volunteer",
  COMMUNITY: "community",
  OTHER: "other",
} as const;
export type ContributionType = (typeof CONTRIBUTION_TYPE)[keyof typeof CONTRIBUTION_TYPE];

export const CONTRIBUTION_STATUS = {
  PENDING: "pending",
  RECEIVED: "received",
  REJECTED: "rejected",
} as const;
export type ContributionStatus =
  (typeof CONTRIBUTION_STATUS)[keyof typeof CONTRIBUTION_STATUS];

export const COMMENT_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  FLAGGED: "flagged",
} as const;
export type CommentStatus = (typeof COMMENT_STATUS)[keyof typeof COMMENT_STATUS];

export const UPDATE_REQUEST_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;
export type UpdateRequestStatus =
  (typeof UPDATE_REQUEST_STATUS)[keyof typeof UPDATE_REQUEST_STATUS];

export const ANNOUNCEMENT_TYPE = {
  NOTICE: "notice",
  ALERT: "alert",
  EVENT: "event",
  NEWS: "news",
} as const;
export type AnnouncementType =
  (typeof ANNOUNCEMENT_TYPE)[keyof typeof ANNOUNCEMENT_TYPE];

export const NOTIFICATION_TYPE = {
  PROJECT: "project",
  CONTRIBUTION: "contribution",
  COMMENT: "comment",
  UPDATE_REQUEST: "update_request",
  ANNOUNCEMENT: "announcement",
  SYSTEM: "system",
} as const;
export type NotificationType =
  (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];
