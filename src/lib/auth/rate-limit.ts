export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

const DEFAULT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const STUDENT_LOGIN_MAX_FAILURES = 5;
const PASSWORD_RESET_MAX_REQUESTS = 5;
const STAFF_INVITE_MAX_REQUESTS = 10;

const buckets = new Map<string, number[]>();

function pruneAndGet(fullKey: string, windowMs: number, now: number): number[] {
  const cutoff = now - windowMs;
  const existing = buckets.get(fullKey) ?? [];
  const fresh = existing.filter((timestamp) => timestamp > cutoff);
  if (fresh.length === 0) {
    buckets.delete(fullKey);
  } else {
    buckets.set(fullKey, fresh);
  }
  return fresh;
}

function pruneOverflowIfNeeded(windowMs: number, now: number): void {
  if (buckets.size <= 2000) return;
  const cutoff = now - windowMs;
  for (const [key, timestamps] of buckets.entries()) {
    const fresh = timestamps.filter((t) => t > cutoff);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      buckets.set(key, fresh);
    }
  }
}

/**
 * Extracts a normalized client IP key from standard proxy headers without
 * ever logging personal information.
 */
export function extractClientIp(headersLike: {
  get(name: string): string | null;
}): string {
  const forwarded = headersLike.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = headersLike.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

/**
 * Checks AND consumes one token in a sliding window rate limit bucket.
 */
export function checkSlidingWindowRateLimit(
  bucket: string,
  key: string,
  maxRequests: number,
  windowMs: number = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const fullKey = `${bucket}:${key}`;
  const recent = pruneAndGet(fullKey, windowMs, now);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  recent.push(now);
  buckets.set(fullKey, recent);
  pruneOverflowIfNeeded(windowMs, now);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, maxRequests - recent.length),
  };
}

/**
 * Checks whether failed student login attempts for `(ip, username)` have
 * exceeded the limit (5 failed attempts per 15 minutes). Does not increment
 * on check; call `recordStudentLoginFailure` on invalid credentials and
 * `clearStudentLoginFailures` on success.
 */
export function checkStudentLoginRateLimit(
  ip: string,
  username: string
): RateLimitResult {
  const now = Date.now();
  const fullKey = `student-login:${ip}:${username.trim().toLowerCase()}`;
  const recent = pruneAndGet(fullKey, DEFAULT_WINDOW_MS, now);

  if (recent.length >= STUDENT_LOGIN_MAX_FAILURES) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + DEFAULT_WINDOW_MS - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: STUDENT_LOGIN_MAX_FAILURES - recent.length,
  };
}

export function recordStudentLoginFailure(ip: string, username: string): void {
  const now = Date.now();
  const fullKey = `student-login:${ip}:${username.trim().toLowerCase()}`;
  const recent = pruneAndGet(fullKey, DEFAULT_WINDOW_MS, now);
  recent.push(now);
  buckets.set(fullKey, recent);
  pruneOverflowIfNeeded(DEFAULT_WINDOW_MS, now);
}

export function clearStudentLoginFailures(ip: string, username: string): void {
  const fullKey = `student-login:${ip}:${username.trim().toLowerCase()}`;
  buckets.delete(fullKey);
}

export function checkPasswordResetRateLimit(ip: string): RateLimitResult {
  return checkSlidingWindowRateLimit(
    "password-reset",
    ip,
    PASSWORD_RESET_MAX_REQUESTS,
    DEFAULT_WINDOW_MS
  );
}

export function checkStaffInviteAcceptRateLimit(ip: string): RateLimitResult {
  return checkSlidingWindowRateLimit(
    "staff-invite-accept",
    ip,
    STAFF_INVITE_MAX_REQUESTS,
    DEFAULT_WINDOW_MS
  );
}
