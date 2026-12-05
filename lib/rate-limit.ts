

export interface RateLimitPolicy {
  limit: number;
  windowMs: number;
  scope: 'user' | 'admin' | 'ip';
  description: string;
}

export const RATE_LIMIT_POLICIES = {

  ATTENDANCE_MUTATION: {
    limit: 60,
    windowMs: 60 * 1000,
    scope: 'user',
    description: 'Attendance mark/unmark toggle requests',
  },

  ATTENDANCE_SUMMARY: {
    limit: 120,
    windowMs: 60 * 1000,
    scope: 'user',
    description: 'Summary and Eligibility Line calculations',
  },

  OCR_IMPORT: {
    limit: 5,
    windowMs: 60 * 60 * 1000,
    scope: 'admin',
    description: 'Gemini Multimodal OCR register extraction',
  },

  CLASS_GENERATION: {
    limit: 10,
    windowMs: 60 * 60 * 1000,
    scope: 'admin',
    description: 'Schedule generation from templates and exceptions',
  },

  AUTH_LOGIN: {
    limit: 10,
    windowMs: 10 * 60 * 1000,
    scope: 'ip',
    description: 'Google OAuth initialization attempts',
  },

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
