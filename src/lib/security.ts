import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();
const MAX_MEMORY_BUCKETS = 2000;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-zA-Z0-9_.\-\u00C0-\u024F]{2,32}$/;
const CHESSCOM_USERNAME_RE = /^[a-zA-Z0-9_-]{3,25}$/;

export function getClientIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0].trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "local";
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && EMAIL_RE.test(email);
}

export function isValidUsername(username: string): boolean {
  return USERNAME_RE.test(username);
}

export function isValidChessComUsername(username: string): boolean {
  return CHESSCOM_USERNAME_RE.test(username);
}

export function isSafeChessComArchiveUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "api.chess.com";
  } catch {
    return false;
  }
}

export function validatePassword(password: string): { ok: true } | { ok: false; error: string } {
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
    };
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return {
      ok: false,
      error: `Password must be at most ${PASSWORD_MAX_LENGTH} characters long.`,
    };
  }
  return { ok: true };
}

function pruneMemoryBuckets(now: number) {
  if (memoryBuckets.size < MAX_MEMORY_BUCKETS) return;
  for (const [k, v] of memoryBuckets) {
    if (v.resetAt <= now) memoryBuckets.delete(k);
  }
  if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
    const excess = memoryBuckets.size - Math.floor(MAX_MEMORY_BUCKETS / 2);
    let removed = 0;
    for (const k of memoryBuckets.keys()) {
      memoryBuckets.delete(k);
      removed++;
      if (removed >= excess) break;
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Sliding-window rate limiter.
 * Uses in-memory fast path and optional SQLite/Turso backing for auth endpoints
 * so limits survive across Vercel serverless cold starts.
 */
export async function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
  persistent?: boolean;
}): Promise<RateLimitResult> {
  const { key, limit, windowMs, persistent = false } = options;
  const now = Date.now();
  pruneMemoryBuckets(now);

  // Fast-path in-memory check first
  const mem = memoryBuckets.get(key);
  if (mem && mem.resetAt > now && mem.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((mem.resetAt - now) / 1000)),
    };
  }

  if (persistent) {
    try {
      const row = await dbGet<{ count: number; reset_at: number }>(
        "SELECT count, reset_at FROM rate_limits WHERE key = ?",
        [key]
      );

      if (!row || Number(row.reset_at) <= now) {
        const resetAt = now + windowMs;
        await dbRun(
          `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
           ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at`,
          [key, resetAt]
        );
        memoryBuckets.set(key, { count: 1, resetAt });
        return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSec: 0 };
      }

      const nextCount = Number(row.count) + 1;
      const resetAt = Number(row.reset_at);
      await dbRun("UPDATE rate_limits SET count = ? WHERE key = ?", [nextCount, key]);
      memoryBuckets.set(key, { count: nextCount, resetAt });

      if (nextCount > limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSec: Math.max(1, Math.ceil((resetAt - now) / 1000)),
        };
      }
      return { allowed: true, remaining: Math.max(0, limit - nextCount), retryAfterSec: 0 };
    } catch {
      // Fall through to in-memory limiter if DB is unavailable
    }
  }

  if (!mem || mem.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSec: 0 };
  }

  mem.count += 1;
  if (mem.count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((mem.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, remaining: Math.max(0, limit - mem.count), retryAfterSec: 0 };
}

export function rateLimitExceededResponse(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      error: `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
      },
    }
  );
}

export function resetRateLimitStore(): void {
  memoryBuckets.clear();
}
