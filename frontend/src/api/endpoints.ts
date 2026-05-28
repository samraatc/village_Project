import { apiClient } from "./axios";
import type {
  ApiResponse,
  Announcement,
  BlogPost,
  Comment,
  Contribution,
  PaginationMeta,
  Project,
  TransparencyReport,
  UpdateRequest,
  User,
  VillageSettings,
} from "@/types";

interface Paged<T> {
  items: T[];
  meta: PaginationMeta;
}

async function listGet<T>(url: string, params?: Record<string, unknown>): Promise<Paged<T>> {
  const { data } = await apiClient.get<ApiResponse<T[]>>(url, { params });
  return { items: data.data, meta: data.meta as PaginationMeta };
}

async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await apiClient.get<ApiResponse<T>>(url, { params });
  return data.data;
}

async function post<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await apiClient.post<ApiResponse<T>>(url, body);
  return data.data;
}

async function patch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await apiClient.patch<ApiResponse<T>>(url, body);
  return data.data;
}

async function del<T = null>(url: string): Promise<T> {
  const { data } = await apiClient.delete<ApiResponse<T>>(url);
  return data.data;
}

// Auth
export const authApi = {
  login: (body: { email: string; password: string }) =>
    post<{ user: User; accessToken: string }>("/auth/login", body),
  /** Admin-only: create a new user account (current admin session is preserved). */
  createUser: (body: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: "user" | "editor" | "admin" | "super_admin";
  }) => post<{ user: User }>("/auth/register", body),
  refresh: () => post<{ accessToken: string }>("/auth/refresh"),
  logout: () => post<null>("/auth/logout"),
  me: () => get<User>("/auth/me"),
  updateMe: (body: { name?: string; phone?: string; avatar?: { url: string; publicId?: string } }) =>
    patch<User>("/auth/me", body),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    post<null>("/auth/change-password", body),
};

// Settings
export const settingsApi = {
  get: () => get<VillageSettings>("/settings"),
  update: (body: Partial<VillageSettings>) => patch<VillageSettings>("/settings", body),
};

// Projects
export const projectsApi = {
  list: (params?: Record<string, unknown>) => listGet<Project>("/projects", params),
  adminList: (params?: Record<string, unknown>) => listGet<Project>("/projects/admin/all", params),
  bySlug: (slug: string) => get<Project>(`/projects/slug/${slug}`),
  byId: (id: string) => get<Project>(`/projects/${id}`),
  create: (body: Partial<Project>) => post<Project>("/projects", body),
  update: (id: string, body: Partial<Project>) => patch<Project>(`/projects/${id}`, body),
  remove: (id: string) => del(`/projects/${id}`),
  approve: (id: string) => post<Project>(`/projects/${id}/approve`),
  postUpdate: (id: string, body: { title: string; message: string }) =>
    post<Project>(`/projects/${id}/updates`, body),
  stats: () => get<{
    byStatus: { _id: string; count: number }[];
    byCategory: { _id: string; count: number }[];
    totals: { totalBudget: number; totalSpent: number; avgProgress: number; count: number };
  }>("/projects/stats"),
};

// Contributions
export const contributionsApi = {
  list: (params?: Record<string, unknown>) => listGet<Contribution>("/contributions", params),
  byId: (id: string) => get<Contribution>(`/contributions/${id}`),
  create: (body: Partial<Contribution>) => post<Contribution>("/contributions", body),
  update: (id: string, body: Partial<Contribution>) =>
    patch<Contribution>(`/contributions/${id}`, body),
  remove: (id: string) => del(`/contributions/${id}`),
  bulkCreate: (rows: Array<Record<string, unknown>>) =>
    post<{
      total: number;
      created: number;
      failed: number;
      threshold: number;
      results: { index: number; ok: boolean; error?: string; classification: "small" | "large" }[];
    }>("/contributions/bulk", { rows }),
  stats: (params?: Record<string, unknown>) =>
    get<{
      totals: { total: number; count: number };
      byType: { _id: string; total: number; count: number }[];
      monthly: { _id: { year: number; month: number }; total: number; count: number }[];
    }>("/contributions/stats", params),
};

// Announcements
export const announcementsApi = {
  list: (params?: Record<string, unknown>) => listGet<Announcement>("/announcements", params),
  adminList: (params?: Record<string, unknown>) =>
    listGet<Announcement>("/announcements/admin/all", params),
  bySlug: (slug: string) => get<Announcement>(`/announcements/slug/${slug}`),
  create: (body: Partial<Announcement>) => post<Announcement>("/announcements", body),
  update: (id: string, body: Partial<Announcement>) =>
    patch<Announcement>(`/announcements/${id}`, body),
  remove: (id: string) => del(`/announcements/${id}`),
};

// Blogs
export const blogApi = {
  list: (params?: Record<string, unknown>) => listGet<BlogPost>("/blogs", params),
  adminList: (params?: Record<string, unknown>) => listGet<BlogPost>("/blogs/admin/all", params),
  bySlug: (slug: string) => get<BlogPost>(`/blogs/slug/${slug}`),
  create: (body: Partial<BlogPost>) => post<BlogPost>("/blogs", body),
  update: (id: string, body: Partial<BlogPost>) => patch<BlogPost>(`/blogs/${id}`, body),
  remove: (id: string) => del(`/blogs/${id}`),
};

// Comments
export const commentsApi = {
  list: (params?: Record<string, unknown>) => listGet<Comment>("/comments", params),
  create: (body: Partial<Comment>) => post<Comment>("/comments", body),
  moderate: (id: string, body: { status: string }) =>
    patch<Comment>(`/comments/${id}/moderate`, body),
  like: (id: string) => post<Comment>(`/comments/${id}/like`),
  report: (id: string) => post<Comment>(`/comments/${id}/report`),
  remove: (id: string) => del(`/comments/${id}`),
};

// Update requests
export const updateRequestsApi = {
  list: (params?: Record<string, unknown>) => listGet<UpdateRequest>("/update-requests", params),
  mine: (params?: Record<string, unknown>) =>
    listGet<UpdateRequest>("/update-requests/mine", params),
  create: (body: Partial<UpdateRequest>) => post<UpdateRequest>("/update-requests", body),
  review: (id: string, body: { status: string; reviewNotes?: string }) =>
    patch<UpdateRequest>(`/update-requests/${id}/review`, body),
  remove: (id: string) => del(`/update-requests/${id}`),
};

// Transparency
export const transparencyApi = {
  list: (params?: Record<string, unknown>) =>
    listGet<TransparencyReport>("/transparency", params),
  bySlug: (slug: string) => get<TransparencyReport>(`/transparency/slug/${slug}`),
  adminList: (params?: Record<string, unknown>) =>
    listGet<TransparencyReport>("/transparency/admin/all", params),
  create: (body: Partial<TransparencyReport>) =>
    post<TransparencyReport>("/transparency", body),
  update: (id: string, body: Partial<TransparencyReport>) =>
    patch<TransparencyReport>(`/transparency/${id}`, body),
  remove: (id: string) => del(`/transparency/${id}`),
};

// Users
export const usersApi = {
  list: (params?: Record<string, unknown>) => listGet<User>("/users", params),
  byId: (id: string) => get<User>(`/users/${id}`),
  update: (id: string, body: Partial<User>) => patch<User>(`/users/${id}`, body),
  remove: (id: string) => del(`/users/${id}`),
};

// Analytics
export const analyticsApi = {
  dashboard: () =>
    get<{
      counts: { projects: number; users: number; pendingComments: number; pendingRequests: number };
      projectByStatus: { _id: string; count: number }[];
      contribution: {
        totals: { total: number; count: number };
        byType: { _id: string; total: number; count: number }[];
        monthly: { _id: { year: number; month: number }; total: number; count: number }[];
      };
      topViewed: Project[];
    }>("/analytics/dashboard"),
};

// Gallery
export interface GalleryItem {
  _id: string;
  title?: string;
  description?: string;
  url: string;
  publicId?: string;
  thumbnailUrl?: string;
  type: "image" | "video";
  album?: string;
  project?: string;
  isPublished: boolean;
  tags: string[];
  uploadedBy: { _id: string; name: string } | string;
  createdAt: string;
}
export const galleryApi = {
  list: (params?: Record<string, unknown>) => listGet<GalleryItem>("/gallery", params),
  create: (body: Partial<GalleryItem>) => post<GalleryItem>("/gallery", body),
  update: (id: string, body: Partial<GalleryItem>) =>
    patch<GalleryItem>(`/gallery/${id}`, body),
  remove: (id: string) => del(`/gallery/${id}`),
};

// AI extraction (contribution receipts → structured fields)
export interface ExtractedContribution {
  contributorName: string | null;
  amount: number | null;
  currency: string | null;
  date: string | null;
  type: "government" | "ngo" | "donation" | "volunteer" | "community" | "other" | null;
  purpose: string | null;
  notes: string | null;
  confidence: number;
  provider: string;
  model: string;
}
export const aiApi = {
  status: () =>
    get<{ enabled: boolean; provider: string; model: string }>("/ai/status"),
  extractContribution: (body: { url: string; mimetype?: string }) =>
    post<ExtractedContribution>("/ai/extract-contribution", body),
};

// Uploads
export const uploadsApi = {
  single: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await apiClient.post<ApiResponse<{ url: string; publicId: string }>>(
      "/uploads/single",
      fd,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data.data;
  },
};
