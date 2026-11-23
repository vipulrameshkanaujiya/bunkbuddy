/**
 * BunkBuddy 2.0 — Unit Tests: REST API Router, Rate Limiter & Immutable Audit Logger
 */

import { describe, it, expect } from 'vitest';
import { apiRouter } from '../../src/backend/api/router';
import { authService } from '../../src/backend/auth';
import { AuditLogger } from '../../src/backend/audit';
import { defaultRateLimiter, RATE_LIMIT_POLICIES } from '../../lib/rate-limit';

describe('RESTful API Router & Security Checkpoint 3', () => {
  let authToken: string;

  it('rejects routes lacking /api/v1/ prefix with RFC 7807 404 Problem Details', async () => {
    const res = await apiRouter.handle({
      method: 'GET',
      url: '/api/v2/unversioned',
      headers: {},
    });

    expect(res.status).toBe(404);
    expect(res.headers['Content-Type']).toBe('application/problem+json');
    expect(res.body.title).toBe('Route Not Found');
  });

  it('exchanges valid institutional Google token for JWT session', async () => {
    const res = await apiRouter.handle({
      method: 'POST',
      url: '/api/v1/auth/tokens',
      headers: { 'Content-Type': 'application/json' },
      body: { idToken: 'valid_google_oauth_token_with_aiims_domain' },
    });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    authToken = res.body.accessToken;
  });

  it('rejects Google OAuth from unauthorized non-AIIMS domain with 401 Problem Details', async () => {
    const res = await apiRouter.handle({
      method: 'POST',
      url: '/api/v1/auth/tokens',
      headers: { 'Content-Type': 'application/json' },
      body: { idToken: 'token_with_invalid_domain_gmail' },
    });

    expect(res.status).toBe(401);
    expect(res.headers['Content-Type']).toBe('application/problem+json');
    expect(res.body.title).toContain('Unauthorized');
  });

  it('protects private endpoints requiring Bearer token authorization', async () => {
    const res = await apiRouter.handle({
      method: 'GET',
      url: '/api/v1/students/me',
      headers: {},
    });

    expect(res.status).toBe(401);
    expect(res.body.type).toContain('authentication-required');
  });

  it('allows access to student profile with valid JWT Bearer header', async () => {
    const res = await apiRouter.handle({
      method: 'GET',
      url: '/api/v1/students/me',
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(res.status).toBe(200);
    expect(res.body.email).toContain('@aiims.edu');
    expect(res.body.rollNumber).toBe('2101042');
  });

  it('validates and accepts offline attendance mutations batch', async () => {
    const res = await apiRouter.handle({
      method: 'POST',
      url: '/api/v1/attendance/sync',
      headers: { Authorization: `Bearer ${authToken}` },
      body: {
        mutations: [
          {
            classId: 'cls_101',
            date: '2026-11-23',
            status: 'PRESENT',
            clientMutationId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
            tappedAt: Date.now(),
          },
        ],
      },
    });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ACKNOWLEDGED');
    expect(res.body.syncedCount).toBe(1);
  });

  it('allows students to raise formal attendance disputes', async () => {
    const res = await apiRouter.handle({
      method: 'POST',
      url: '/api/v1/disputes',
      headers: { Authorization: `Bearer ${authToken}` },
      body: {
        subjectCode: 'ANAT',
        reason: 'Attended gross anatomy practical on 12th Oct but marked absent.',
      },
    });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('OPEN');
    expect(res.body.disputeId).toBeDefined();
  });
});

describe('Token-Bucket Rate Limiter Engine (lib/rate-limit.ts)', () => {
  it('enforces rate limit policy on rapid repeated requests', async () => {
    const policy = {
      limit: 3,
      windowMs: 5000,
      scope: 'ip' as const,
      description: 'Test Rate Limit',
    };

    const key = `rate_test_${Date.now()}`;

    const r1 = await defaultRateLimiter.check(key, policy);
    expect(r1.success).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = await defaultRateLimiter.check(key, policy);
    expect(r2.success).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = await defaultRateLimiter.check(key, policy);
    expect(r3.success).toBe(true);
    expect(r3.remaining).toBe(0);

    // 4th request must be rejected
    const r4 = await defaultRateLimiter.check(key, policy);
    expect(r4.success).toBe(false);
    expect(r4.remaining).toBe(0);
  });
});

describe('Immutable Audit Logging with SHA-256 Chaining (src/backend/audit.ts)', () => {
  it('logs administrative actions and maintains tamper-evident hash chaining', async () => {
    const logger = new AuditLogger();

    const entry1 = await logger.logAction({
      adminId: 'adm_01',
      action: 'ATTENDANCE_OVERRIDE',
      entityType: 'attendance_records',
      entityId: 'rec_01',
      oldValue: { theoryAttended: 24 },
      newValue: { theoryAttended: 25 },
      reason: 'Dispute disp_123 verified via paper clinical register',
    });

    expect(entry1.prevLogHash).toBe('GENESIS_BLOCK_NMC_AIIMS_2026');
    expect(entry1.logHash).toBeDefined();

    const entry2 = await logger.logAction({
      adminId: 'adm_01',
      action: 'BATCH_TRANSFER',
      entityType: 'batches',
      entityId: 'batch_2023',
      oldValue: { cohort: '2022' },
      newValue: { cohort: '2023' },
      reason: 'Year-back governance transfer',
    });

    expect(entry2.prevLogHash).toBe(entry1.logHash);

    // Verify cryptographic integrity of the chain
    const isChainValid = await logger.verifyIntegrity();
    expect(isChainValid).toBe(true);
  });
});
