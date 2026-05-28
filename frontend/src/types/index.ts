export type Role = "super_admin" | "admin" | "editor" | "user";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar?: { url: string };
  isVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = "planned" | "in_progress" | "completed" | "delayed" | "cancelled";
export type ProjectCategory =
  | "road"
  | "water"
  | "school"
  | "health"
  | "electricity"
  | "agriculture"
  | "infrastructure"
  | "other";

export interface Media {
  url: string;
  publicId?: string;
  caption?: string;
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  summary?: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  fundingSource?: string;
  startDate?: string;
  endDate?: string;
  expectedCompletionDate?: string;
  location?: { name?: string; latitude?: number; longitude?: number };
  coverImage?: Media;
  gallery: Media[];
  documents: { url: string; name: string; size?: number }[];
  milestones: {
    _id?: string;
    title: string;
    description?: string;
    dueDate?: string;
    completedAt?: string;
    status: "pending" | "completed";
  }[];
  updates: {
    _id?: string;
    title: string;
    message: string;
    postedBy: { _id: string; name: string; avatar?: { url: string } } | string;
    postedAt: string;
    images?: Media[];
  }[];
  views: number;
  isPublic: boolean;
  isFeatured: boolean;
  tags: string[];
  createdBy: { _id: string; name: string } | string;
  approvedBy?: { _id: string; name: string } | string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type ContributionType =
  | "government"
  | "ngo"
  | "donation"
  | "volunteer"
  | "community"
  | "other";
export type ContributionStatus = "pending" | "received" | "rejected";

export interface Contribution {
  _id: string;
  contributorName: string;
  contributorEmail?: string;
  type: ContributionType;
  amount: number;
  currency: string;
  inKindDescription?: string;
  purpose?: string;
  project?: { _id: string; title: string; slug: string } | string;
  date: string;
  status: ContributionStatus;
  receipt?: Media;
  notes?: string;
  isAnonymous: boolean;
  recordedBy: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  _id: string;
  title: string;
  slug: string;
  content: string;
  type: "notice" | "alert" | "event" | "news";
  priority: "low" | "normal" | "high" | "critical";
  isPinned: boolean;
  isPublished: boolean;
  publishedAt?: string;
  expiresAt?: string;
  coverImage?: Media;
  attachments: { url: string; name: string }[];
  author: { _id: string; name: string; avatar?: { url: string } } | string;
  views: number;
  createdAt: string;
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: Media;
  category?: string;
  tags: string[];
  author: { _id: string; name: string; avatar?: { url: string } } | string;
  status: "draft" | "published" | "archived";
  publishedAt?: string;
  views: number;
  readingMinutes?: number;
  createdAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  author: { _id: string; name: string; avatar?: { url: string }; role: Role } | string;
  project?: string;
  blog?: string;
  announcement?: string;
  parent?: string;
  status: "pending" | "approved" | "rejected" | "flagged";
  likes: string[];
  reportCount: number;
  createdAt: string;
}

export interface UpdateRequest {
  _id: string;
  type: "correction" | "wrong_data" | "local_news" | "project_update" | "other";
  title: string;
  description: string;
  targetProject?: { _id: string; title: string; slug: string } | string;
  submittedBy: { _id: string; name: string; email: string } | string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: { _id: string; name: string } | string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
}

export interface TransparencyReport {
  _id: string;
  title: string;
  slug: string;
  period: { from: string; to: string };
  summary?: string;
  totalFunding: number;
  totalSpent: number;
  breakdown: { category: string; amount: number; note?: string }[];
  highlights?: string[];
  documents: { url: string; name: string }[];
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
}

export interface VillageSettings {
  villageName: string;
  villageTagline?: string;
  description?: string;
  district?: string;
  state?: string;
  country?: string;
  pincode?: string;
  contactEmail?: string;
  contactPhone?: string;
  officeAddress?: string;
  latitude?: number;
  longitude?: number;
  logo?: Media;
  primaryColor?: string;
  socials?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  features?: {
    commentsEnabled: boolean;
    updateRequestsEnabled: boolean;
    publicContributionsEnabled: boolean;
  };
  contributionLargeAmountThreshold?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
