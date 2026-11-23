/**
 * BunkBuddy 2.0 — Unit Tests: Institutional Authentication & JWT Security
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { InstitutionalAuthService } from '../../src/backend/auth';

describe('Institutional Authentication & Domain Lock (Decision D03, D11)', () => {
  let auth: InstitutionalAuthService;

  beforeEach(() => {
    auth = new InstitutionalAuthService('test-jwt-secret-key-32-bytes-long!');
  });

  it('permits verified @aiims.edu institutional email addresses', () => {
    const verified = auth.verifyInstitutionalIdentity({
      email: 'prashant.mbbs2023@aiims.edu',
      name: 'Prashant Kumar',
      sub: 'google-sub-12345',
    });

    expect(verified.email).toBe('prashant.mbbs2023@aiims.edu');
    expect(verified.name).toBe('Prashant Kumar');
  });

  it('strictly rejects personal @gmail.com accounts with 401 Unauthorized', () => {
    expect(() => {
      auth.verifyInstitutionalIdentity({
        email: 'prashant@gmail.com',
        name: 'Prashant Kumar',
        sub: 'google-sub-99999',
      });
    }).toThrow(/Only verified AIIMS institutional accounts/);
  });

  it('strictly rejects non-AIIMS university domains (e.g. @delhi.edu)', () => {
    expect(() => {
      auth.verifyInstitutionalIdentity({
        email: 'doctor@delhi.edu',
        name: 'Delhi Student',
        sub: 'google-sub-77777',
      });
    }).toThrow(/Only verified AIIMS institutional accounts/);
  });

  it('issues cryptographically verifiable JWT access tokens (15-min expiry)', async () => {
    const user = {
      id: 'usr_aiims_001',
      email: 'student.mbbs2023@aiims.edu',
      name: 'Student One',
      rollNumber: '2101001',
      cohort: 'MBBS 2023 (2nd Prof)',
      role: 'STUDENT' as const,
    };

    const tokens = await auth.issueTokens(user);
    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
    expect(tokens.expiresIn).toBe(900); // 15 minutes

    const decoded = await auth.verifyAccessToken(tokens.accessToken);
    expect(decoded.userId).toBe(user.id);
    expect(decoded.email).toBe(user.email);
    expect(decoded.role).toBe('STUDENT');
  });

  it('rejects tampered or forged JWT signatures', async () => {
    const user = {
      id: 'usr_aiims_002',
      email: 'student2.mbbs2023@aiims.edu',
      name: 'Student Two',
      rollNumber: '2101002',
      cohort: 'MBBS 2023 (2nd Prof)',
      role: 'STUDENT' as const,
    };

    const tokens = await auth.issueTokens(user);
    const [h, p] = tokens.accessToken.split('.');
    const forgedToken = `${h}.${p}.invalid_forged_signature`;

    await expect(auth.verifyAccessToken(forgedToken)).rejects.toThrow();
  });

  it('rotates refresh tokens and invalidates old ones immediately', async () => {
    const user = {
      id: 'usr_aiims_003',
      email: 'student3.mbbs2023@aiims.edu',
      name: 'Student Three',
      rollNumber: '2101003',
      cohort: 'MBBS 2023 (2nd Prof)',
      role: 'STUDENT' as const,
    };

    const initialTokens = await auth.issueTokens(user);

    const rotatedTokens = await auth.rotateRefreshToken(initialTokens.refreshToken, async () => user);
    expect(rotatedTokens.accessToken).toBeDefined();
    expect(rotatedTokens.refreshToken).not.toBe(initialTokens.refreshToken);

    // Old refresh token must be invalidated
    await expect(
      auth.rotateRefreshToken(initialTokens.refreshToken, async () => user)
    ).rejects.toThrow(/Invalid or expired refresh token/);
  });
});
