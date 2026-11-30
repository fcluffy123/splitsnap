// lib/rateLimit.ts
// Server-only scan rate limit: 10 scans per IP per hour (sliding window).
// Uses Upstash Redis when UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
// are set, so the limit is shared across all serverless instances. Without
// them (local dev) it falls back to an in-memory limiter that lives only in
// this server instance.
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const upstash =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(RATE_LIMIT, "1 h"),
        prefix: "splitsnap:scan",
      })
    : null;

const scanCounts = new Map<string, { count: number; windowStart: number }>();

function checkMemoryRateLimit(ip: string): boolean {
  const now = Date.now();
  // Occasionally drop expired entries so the map can't grow forever.
  if (scanCounts.size > 500) {
    for (const [k, v] of scanCounts) {
      if (now - v.windowStart >= RATE_WINDOW_MS) scanCounts.delete(k);
    }
  }
  const entry = scanCounts.get(ip);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    scanCounts.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count += 1;
  return true;
}

/** True if this IP may scan now (and counts the scan). */
export async function checkRateLimit(ip: string): Promise<boolean> {
  if (!upstash) return checkMemoryRateLimit(ip);
  try {
    const { success } = await upstash.limit(ip);
    return success;
  } catch (e) {
    // Redis unreachable: don't block scanning, use the per-instance limit instead.
    console.error("Upstash rate limit error, using in-memory fallback:", e);
    return checkMemoryRateLimit(ip);
  }
}
