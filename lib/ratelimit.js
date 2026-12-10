import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { HttpError } from "./http";

const MAX_REQUESTS = 30;
const WINDOW_MS = 10 * 60 * 1000;

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

const redisLimiter =
  url && token
    ? new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(MAX_REQUESTS, "10 m"),
        prefix: "maieutic",
      })
    : null;

const memory = new Map();

function memoryLimit(key) {
  const now = Date.now();
  const hits = (memory.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) {
    memory.set(key, hits);
    return false;
  }
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) memory.delete(memory.keys().next().value);
  return true;
}

function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded && forwarded.split(",")[0].trim()) || request.headers.get("x-real-ip") || "local";
}

export async function enforceRateLimit(request) {
  const ip = clientIp(request);
  let allowed;
  if (redisLimiter) {
    try {
      allowed = (await redisLimiter.limit(ip)).success;
    } catch {
      allowed = memoryLimit(ip);
    }
  } else {
    allowed = memoryLimit(ip);
  }
  if (!allowed) {
    throw new HttpError(429, "You're going a little fast. Take a minute to think, then try again.");
  }
}