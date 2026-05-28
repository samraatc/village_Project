import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { facebookService } from "../services/facebook.service";
import { Announcement } from "../models/Announcement.model";
import { Blog } from "../models/Blog.model";
import { env } from "../config/env";

function makePublicLink(path: string): string | undefined {
  if (!env.FRONTEND_URL) return undefined;
  const base = env.FRONTEND_URL.split(",")[0].replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const socialController = {
  status: asyncHandler(async (_req: Request, res: Response) => {
    ApiResponse.ok(res, { facebook: { configured: facebookService.isConfigured() } }, "Social status");
  }),

  // POST /social/facebook/publish  body: { message, link?, imageUrl? }
  publishFacebook: asyncHandler(async (req: Request, res: Response) => {
    const { message, link, imageUrl } = req.body as {
      message: string;
      link?: string;
      imageUrl?: string;
    };
    const result = await facebookService.publishPost({ message, link, imageUrl });
    ApiResponse.created(res, result, "Published to Facebook");
  }),

  // POST /social/facebook/publish/announcement/:id
  publishAnnouncement: asyncHandler(async (req: Request, res: Response) => {
    const a = await Announcement.findById(req.params.id);
    if (!a) throw ApiError.notFound("Announcement not found");

    const link = makePublicLink(`/announcements/${a.slug}`);
    const text = a.content.replace(/<[^>]+>/g, "").trim().slice(0, 1500);
    const message = `${a.title}\n\n${text}`;

    const result = await facebookService.publishPost({
      message,
      link,
      imageUrl: a.coverImage?.url,
    });

    a.facebookPostId = result.id;
    a.facebookPermalink = result.permalink;
    a.facebookPublishedAt = new Date();
    await a.save();

    ApiResponse.ok(res, { announcement: a, facebook: result }, "Announcement published to Facebook");
  }),

  // POST /social/facebook/publish/blog/:id
  publishBlog: asyncHandler(async (req: Request, res: Response) => {
    const post = await Blog.findById(req.params.id);
    if (!post) throw ApiError.notFound("Blog post not found");
    if (post.status !== "published") {
      throw ApiError.badRequest("Publish the post on the site first before sharing to Facebook.");
    }

    const link = makePublicLink(`/blog/${post.slug}`);
    const message =
      post.excerpt?.trim() ||
      post.content.replace(/<[^>]+>/g, "").trim().slice(0, 800);
    const headline = `${post.title}\n\n${message}`;

    const result = await facebookService.publishPost({
      message: headline,
      link,
      imageUrl: post.coverImage?.url,
    });

    post.facebookPostId = result.id;
    post.facebookPermalink = result.permalink;
    post.facebookPublishedAt = new Date();
    await post.save();

    ApiResponse.ok(res, { blog: post, facebook: result }, "Blog post published to Facebook");
  }),
};
