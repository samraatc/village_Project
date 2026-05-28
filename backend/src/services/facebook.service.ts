/**
 * Facebook Page publishing service (Meta Graph API).
 *
 * Requires env:
 *   FACEBOOK_PAGE_ID
 *   FACEBOOK_PAGE_ACCESS_TOKEN  (long-lived Page access token)
 *   FACEBOOK_API_VERSION        (default v21.0)
 *
 * Endpoints used (Graph API):
 *   POST /{page-id}/feed          — text + optional link
 *   POST /{page-id}/photos        — image upload by URL
 *
 * Long-lived Page tokens never expire (provided the user token doesn't get
 * revoked). Generate via Graph API Explorer or Meta's Token Debugger.
 */
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { logger } from "../config/logger";

interface PublishOptions {
  message: string;
  link?: string;
  imageUrl?: string;
}

export interface FbPublishResult {
  id: string;        // Facebook post id (e.g. "{page_id}_{post_id}")
  postId?: string;   // raw post id without page prefix when available
  permalink?: string;
}

function assertConfigured() {
  if (!env.FACEBOOK_PAGE_ID || !env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    throw ApiError.badRequest(
      "Facebook integration is not configured. Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN in the backend .env."
    );
  }
}

function graphBase() {
  return `https://graph.facebook.com/${env.FACEBOOK_API_VERSION}`;
}

async function postToGraph(path: string, body: Record<string, string>) {
  const url = `${graphBase()}/${path}`;
  const params = new URLSearchParams(body);
  params.set("access_token", env.FACEBOOK_PAGE_ACCESS_TOKEN);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    post_id?: string;
    error?: { message?: string; type?: string; code?: number };
  };
  if (!res.ok || data?.error) {
    const msg = data?.error?.message ?? `Facebook API error (${res.status})`;
    logger.error("[facebook] publish failed", { url, status: res.status, error: data?.error });
    throw ApiError.badRequest(`Facebook: ${msg}`);
  }
  return data;
}

export const facebookService = {
  isConfigured() {
    return !!(env.FACEBOOK_PAGE_ID && env.FACEBOOK_PAGE_ACCESS_TOKEN);
  },

  async publishPost(opts: PublishOptions): Promise<FbPublishResult> {
    assertConfigured();
    const message = opts.message.trim();
    if (!message && !opts.imageUrl) {
      throw ApiError.badRequest("Either a message or an imageUrl is required.");
    }

    let result: { id?: string; post_id?: string };
    if (opts.imageUrl) {
      // /photos returns { id (photo id), post_id (the actual feed post) }
      result = await postToGraph(`${env.FACEBOOK_PAGE_ID}/photos`, {
        url: opts.imageUrl,
        caption: message,
        ...(opts.link ? { link: opts.link } : {}),
      });
    } else {
      result = await postToGraph(`${env.FACEBOOK_PAGE_ID}/feed`, {
        message,
        ...(opts.link ? { link: opts.link } : {}),
      });
    }

    const id = (result.post_id ?? result.id) as string;
    const permalink = id ? `https://www.facebook.com/${id}` : undefined;
    return { id, postId: result.post_id, permalink };
  },

  async deletePost(postId: string): Promise<boolean> {
    assertConfigured();
    const res = await fetch(`${graphBase()}/${postId}?access_token=${env.FACEBOOK_PAGE_ACCESS_TOKEN}`, {
      method: "DELETE",
    });
    return res.ok;
  },
};
