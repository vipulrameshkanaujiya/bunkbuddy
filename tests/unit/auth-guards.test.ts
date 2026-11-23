import { describe, it, expect } from 'vitest';
import {
  validateInstitutionalEmail,
  validateAgeGate,
  assertBatchScope,
  AuthSession,
} from '../../lib/auth/guards';

describe('Authentication Guards', () => {
  it('should accept verified @aiims.edu and subdomain emails', () => {
    expect(validateInstitutionalEmail('vipul@aiims.edu')).toBe(true);
    expect(validateInstitutionalEmail('student@patna.aiims.edu')).toBe(true);
  });

  it('should reject non-institutional personal emails', () => {
    expect(validateInstitutionalEmail('student@gmail.com')).toBe(false);
    expect(validateInstitutionalEmail('hacker@outlook.com')).toBe(false);
    expect(validateInstitutionalEmail('')).toBe(false);
  });

  it('should enforce age gate for users under 13 (COPPA)', () => {
    const currentYear = new Date().getFullYear();
    // User age 12
    const underAge = validateAgeGate(currentYear - 12);
    expect(underAge.valid).toBe(false);
    expect(underAge.reason).toContain('13');

    // User age 19
    const legalAge = validateAgeGate(currentYear - 19);
    expect(legalAge.valid).toBe(true);
  });

  it('should isolate Batch Admin to their assigned batch', () => {
    const adminSession: AuthSession = {
      userId: 'usr_admin_2024',
      email: 'admin2024@aiims.edu',
      role: 'BATCH_ADMIN',
      batchId: 'batch_2024',
      isOnboarded: true,
    };

    // Allowed for own batch
    expect(() => assertBatchScope(adminSession, 'batch_2024')).not.toThrow();

    // Blocked for other batch
    expect(() => assertBatchScope(adminSession, 'batch_2025')).toThrow(
      'Cross-batch administrative access is prohibited.'
    );
  });

  it('should permit Super Admin global access across all batches', () => {
    const superAdminSession: AuthSession = {
      userId: 'usr_super_admin',
      email: 'superadmin@aiims.edu',
      role: 'SUPER_ADMIN',
      isOnboarded: true,
    };

    expect(() => assertBatchScope(superAdminSession, 'batch_2023')).not.toThrow();
    expect(() => assertBatchScope(superAdminSession, 'batch_2026')).not.toThrow();
  });
});
