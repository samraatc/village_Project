/**
 * AI document extraction — reads an image or PDF (by public URL) and
 * returns structured contribution fields ready for form pre-fill.
 *
 * Provider is pluggable via the AI_PROVIDER env var:
 *   - "anthropic" → Claude Messages API with vision/document input
 *   - "openai"    → GPT-4o vision via Chat Completions
 *   - "disabled"  → service returns a friendly "not configured" error
 *
 * Both providers receive the same prompt and return strict JSON; we parse,
 * validate, and normalise the result before returning to the caller.
 */
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { logger } from "../config/logger";
import { CONTRIBUTION_TYPE, ContributionType } from "../constants/enums";

export interface ExtractedContribution {
  contributorName: string | null;
  amount: number | null;
  currency: string | null;
  date: string | null; // ISO yyyy-mm-dd
  type: ContributionType | null;
  purpose: string | null;
  notes: string | null;
  confidence: number; // 0..1
  provider: "anthropic" | "openai";
  model: string;
  rawText?: string; // debug only — first 500 chars
}

const SYSTEM_PROMPT = `You are a receipt, donation slip, and contribution-record extraction assistant for a Village Development Management Platform.

Analyze the attached image or PDF and extract these fields. Reply with STRICT JSON ONLY — no prose, no markdown, no code fences.

Required JSON shape:
{
  "contributorName": string | null,
  "amount": number | null,
  "currency": string | null,
  "date": "YYYY-MM-DD" | null,
  "type": "government" | "ngo" | "donation" | "volunteer" | "community" | "other" | null,
  "purpose": string | null,
  "notes": string | null,
  "confidence": number
}

Rules:
- "amount" must be a plain number (e.g. 15000, not "₹15,000"). Drop thousands separators.
- "currency" must be ISO-4217 (INR, USD, EUR, GBP, etc). Infer from symbols (₹→INR, $→USD, €→EUR).
- "date" in ISO 8601 (YYYY-MM-DD). If only partial date, omit (use null).
- "type": map government grants → "government", NGO grants → "ngo", individual/group donations → "donation", labour/volunteer work → "volunteer", local community pooling → "community". When unsure, use "other".
- "purpose" is a one-line summary of what the contribution funds (e.g. "Road reconstruction Phase 1").
- "notes": any additional useful context.
- "confidence" between 0 and 1. Lower this if the document is unclear or partial.
- Use null for any field you cannot extract — do not guess wildly.
`;

const VALID_TYPES = new Set<string>(Object.values(CONTRIBUTION_TYPE));

function normalise(raw: Record<string, unknown>): ExtractedContribution {
  const num = (v: unknown): number | null => {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const cleaned = v.replace(/[,\s]/g, "");
      const n = parseFloat(cleaned);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  };

  const str = (v: unknown): string | null => {
    if (typeof v !== "string") return null;
    const t = v.trim();
    return t.length === 0 ? null : t;
  };

  const dateStr = (v: unknown): string | null => {
    const s = str(v);
    if (!s) return null;
    // Accept YYYY-MM-DD; otherwise try to parse.
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  };

  const typ = (() => {
    const s = str(raw.type)?.toLowerCase();
    if (s && VALID_TYPES.has(s)) return s as ContributionType;
    return null;
  })();

  const cur = (() => {
    const s = str(raw.currency);
    if (!s) return null;
    return s.toUpperCase().slice(0, 3);
  })();

  return {
    contributorName: str(raw.contributorName),
    amount: num(raw.amount),
    currency: cur,
    date: dateStr(raw.date),
    type: typ,
    purpose: str(raw.purpose),
    notes: str(raw.notes),
    confidence: typeof raw.confidence === "number" ? Math.max(0, Math.min(1, raw.confidence)) : 0.5,
    provider: "anthropic",
    model: "",
  };
}

function tryParseJSON(text: string): Record<string, unknown> | null {
  // Find the first {...} block in case the model added preamble.
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

// ============================================================
// Anthropic provider
// ============================================================
async function extractWithAnthropic(fileUrl: string, mimetype: string): Promise<ExtractedContribution> {
  if (!env.ANTHROPIC_API_KEY) {
    throw ApiError.badRequest("AI extraction not configured: ANTHROPIC_API_KEY missing.");
  }
  const model = env.AI_MODEL || "claude-haiku-4-5-20251001";
  const isPdf = mimetype === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");

  const content: unknown[] = [
    {
      type: isPdf ? "document" : "image",
      source: { type: "url", url: fileUrl },
    },
    {
      type: "text",
      text: "Extract the contribution fields from this document. Reply with strict JSON only.",
    },
  ];

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    logger.error("[ai] anthropic error", { status: res.status, body: errBody.slice(0, 400) });
    throw ApiError.badRequest(`Anthropic API error (${res.status}). ${errBody.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  const parsed = tryParseJSON(text);
  if (!parsed) {
    logger.warn("[ai] anthropic returned unparseable response", { preview: text.slice(0, 300) });
    throw ApiError.badRequest("AI could not parse the document. Please fill the form manually.");
  }

  const result = normalise(parsed);
  result.provider = "anthropic";
  result.model = model;
  result.rawText = text.slice(0, 500);
  return result;
}

// ============================================================
// OpenAI provider
// ============================================================
async function extractWithOpenAI(fileUrl: string, mimetype: string): Promise<ExtractedContribution> {
  if (!env.OPENAI_API_KEY) {
    throw ApiError.badRequest("AI extraction not configured: OPENAI_API_KEY missing.");
  }
  // OpenAI's chat vision endpoint accepts image URLs only. PDFs are not directly supported here.
  const isPdf = mimetype === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");
  if (isPdf) {
    throw ApiError.badRequest(
      "OpenAI provider does not support PDF directly. Switch AI_PROVIDER to 'anthropic' for PDFs."
    );
  }
  const model = env.AI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Extract contribution fields. Reply with strict JSON only." },
            { type: "image_url", image_url: { url: fileUrl } },
          ],
        },
      ],
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    logger.error("[ai] openai error", { status: res.status, body: errBody.slice(0, 400) });
    throw ApiError.badRequest(`OpenAI API error (${res.status}). ${errBody.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content ?? "";
  const parsed = tryParseJSON(text);
  if (!parsed) {
    throw ApiError.badRequest("AI could not parse the document. Please fill the form manually.");
  }

  const result = normalise(parsed);
  result.provider = "openai";
  result.model = model;
  result.rawText = text.slice(0, 500);
  return result;
}

// ============================================================
// Public surface
// ============================================================
export const aiExtractService = {
  isEnabled(): boolean {
    if (env.AI_PROVIDER === "disabled") return false;
    if (env.AI_PROVIDER === "anthropic") return !!env.ANTHROPIC_API_KEY;
    if (env.AI_PROVIDER === "openai") return !!env.OPENAI_API_KEY;
    return false;
  },

  providerInfo() {
    return {
      enabled: this.isEnabled(),
      provider: env.AI_PROVIDER,
      model:
        env.AI_MODEL ||
        (env.AI_PROVIDER === "anthropic" ? "claude-haiku-4-5-20251001" : "gpt-4o-mini"),
    };
  },

  async extractContribution(fileUrl: string, mimetype = ""): Promise<ExtractedContribution> {
    if (!this.isEnabled()) {
      throw ApiError.badRequest(
        "AI extraction is disabled. Set AI_PROVIDER and the corresponding API key in the backend .env."
      );
    }
    if (env.AI_PROVIDER === "anthropic") return extractWithAnthropic(fileUrl, mimetype);
    if (env.AI_PROVIDER === "openai") return extractWithOpenAI(fileUrl, mimetype);
    throw ApiError.badRequest(`Unknown AI provider: ${env.AI_PROVIDER}`);
  },
};
