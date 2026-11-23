/**
 * BunkBuddy 2.0 — Rate Limiting Architecture & Policy Definitions
 * 
 * Source of Truth: master plan 3.0.1.md (§10-M)
 * Uses token-bucket / sliding window algorithms for endpoint protection.
 */

export interface RateLimitPolicy {
  limit: number;
  windowMs: number;
  scope: 'user' | 'admin' | 'ip';
  description: string;
}

export const RATE_LIMIT_POLICIES = {
  // Attendance mutations (60 requests per minute per user)
  ATTENDANCE_MUTATION: {
    limit: 60,
    windowMs: 60 * 1000,
    scope: 'user',
    description: 'Attendance mark/unmark toggle requests',
  },
  // Attendance summary reads (120 requests per minute per user)
  ATTENDANCE_SUMMARY: {
    limit: 120,
    windowMs: 60 * 1000,
    scope: 'user',
    description: 'Summary and Eligibility Line calculations',
  },
  // Admin OCR timetable/register uploads (5 uploads per hour per admin)
  OCR_IMPORT: {
    limit: 5,
    windowMs: 60 * 60 * 1000,
    scope: 'admin',
    description: 'Gemini Multimodal OCR register extraction',
  },
  // Class generation / regeneration cron or manual triggers (10 per hour)
  CLASS_GENERATION: {
    limit: 10,
    windowMs: 60 * 60 * 1000,
    scope: 'admin',
    description: 'Schedule generation from templates and exceptions',
  },
  // Authentication attempts (10 per 10 minutes per IP)
  AUTH_LOGIN: {
    limit: 10,
    windowMs: 10 * 60 * 1000,
    scope: 'ip',
    description: 'Google OAuth initialization attempts',
  },
  // General public reads (300 per minute per IP)
  PUBLIC_READ: {
    limit: 300,
    windowMs: 60 * 1000,
    scope: 'ip',
    description: 'Schedule and public calendar browsing',
  },
} as const satisfies Record<string, RateLimitPolicy>;

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
}

/**
 * In-memory fallback rate limiter for offline / local testing.
 * In production, replaced with @upstash/ratelimit over Redis.
 */
class InMemoryRateLimiter {
  private cache = new Map<string, { count: number; expiresAt: number }>();

  async check(key: string, policy: RateLimitPolicy): Promise<RateLimitResult> {
    const now = Date.now();
    const entry = this.cache.get(key);

    if (!entry || now > entry.expiresAt) {
      this.cache.set(key, { count: 1, expiresAt: now + policy.windowMs });
      return {
        success: true,
        limit: policy.limit,
        remaining: policy.limit - 1,
        resetMs: policy.windowMs,
      };
    }

    if (entry.count >= policy.limit) {
      return {
        success: false,
        limit: policy.limit,
        remaining: 0,
        resetMs: entry.expiresAt - now,
      };
    }

    entry.count += 1;
    return {
      success: true,
      limit: policy.limit,
      remaining: policy.limit - entry.count,
      resetMs: entry.expiresAt - now,
    };
  }
}

export const defaultRateLimiter = new InMemoryRateLimiter();
