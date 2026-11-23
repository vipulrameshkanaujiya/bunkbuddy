/**
 * BunkBuddy 2.0 — Institutional OAuth 2.0 & JWT Authentication Engine
 * 
 * Enforces:
 * - Strict institutional domain lock: ONLY @aiims.edu email addresses allowed (Decision D03, D11)
 * - Cryptographically signed JWT tokens (15-minute access token expiry)
 * - Rotating Refresh Token flow
 * - RFC 7807 Problem Details compliant error formatting
 * - Role-Based Access Control (RBAC): STUDENT, BATCH_ADMIN, SUPER_ADMIN
 */

import { StudentIdentitySchema } from './schemas';

export type UserRole = 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN';

export interface UserSessionPayload {
  userId: string;
  email: string;
  name: string;
  rollNumber: string;
  cohort: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface GoogleTokenPayload {
  email: string;
  name: string;
  sub: string;
  picture?: string;
  hd?: string; // Hosted G-Suite domain
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // in seconds (e.g. 900 for 15 min)
}

const DEFAULT_JWT_SECRET = 'bunkbuddy-aiims-jwt-secret-key-2026-production-sign';
const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export class InstitutionalAuthService {
  private jwtSecret: string;
  private activeRefreshTokens: Map<string, { userId: string; expiresAt: number }> = new Map();

  constructor(jwtSecret: string = DEFAULT_JWT_SECRET) {
    this.jwtSecret = jwtSecret;
  }

  /**
   * Validates Google OAuth Identity & enforces AIIMS Institutional Domain Lock.
   */
  public verifyInstitutionalIdentity(payload: GoogleTokenPayload): {
    email: string;
    name: string;
    authUid: string;
  } {
    if (!payload.email || !payload.email.toLowerCase().endsWith('@aiims.edu')) {
      const err = new Error(
        'Access Denied: Only verified AIIMS institutional accounts (@aiims.edu) are permitted.'
      );
      (err as any).statusCode = 401;
      (err as any).type = 'https://bunkbuddy.aiims.edu/errors/unauthorized-domain';
      (err as any).title = 'Unauthorized Institutional Domain';
      throw err;
    }

    return {
      email: payload.email.toLowerCase().trim(),
      name: payload.name.trim(),
      authUid: payload.sub,
    };
  }

  /**
   * Generates a signed JWT access token and rotating refresh token.
   */
  public async issueTokens(
    user: {
      id: string;
      email: string;
      name: string;
      rollNumber: string;
      cohort: string;
      role: UserRole;
    }
  ): Promise<AuthTokens> {
    // Validate student identity data using Zod
    StudentIdentitySchema.parse({
      email: user.email,
      name: user.name,
      rollNumber: user.rollNumber,
      cohort: user.cohort,
    });

    const now = Math.floor(Date.now() / 1000);
    const payload: UserSessionPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      rollNumber: user.rollNumber,
      cohort: user.cohort,
      role: user.role,
      iat: now,
      exp: now + ACCESS_TOKEN_TTL_SECONDS,
    };

    const accessToken = await this.signJwt(payload);
    const refreshToken = this.generateSecureRandomToken();

    this.activeRefreshTokens.set(refreshToken, {
      userId: user.id,
      expiresAt: now + REFRESH_TOKEN_TTL_SECONDS,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  /**
   * Verifies and decodes a signed JWT access token.
   */
  public async verifyAccessToken(token: string): Promise<UserSessionPayload> {
    try {
      const [headerB64, payloadB64, signature] = token.split('.');
      if (!headerB64 || !payloadB64 || !signature) {
        throw new Error('Malformed JWT structure');
      }

      const expectedSignature = await this.hmacSha256(`${headerB64}.${payloadB64}`, this.jwtSecret);
      if (signature !== expectedSignature) {
        throw new Error('Invalid JWT signature');
      }

      const payloadJson = this.base64UrlDecode(payloadB64);
      const payload: UserSessionPayload = JSON.parse(payloadJson);

      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        const err = new Error('Access token has expired');
        (err as any).statusCode = 401;
        throw err;
      }

      return payload;
    } catch (e: any) {
      const err = new Error(e.message || 'Unauthorized: Token verification failed');
      (err as any).statusCode = 401;
      (err as any).type = 'https://bunkbuddy.aiims.edu/errors/invalid-token';
      (err as any).title = 'Invalid Access Token';
      throw err;
    }
  }

  /**
   * Rotates a Refresh Token to issue a new Access Token.
   */
  public async rotateRefreshToken(
    oldRefreshToken: string,
    userResolver: (userId: string) => Promise<{
      id: string;
      email: string;
      name: string;
      rollNumber: string;
      cohort: string;
      role: UserRole;
    } | null>
  ): Promise<AuthTokens> {
    const session = this.activeRefreshTokens.get(oldRefreshToken);
    const now = Math.floor(Date.now() / 1000);

    if (!session || session.expiresAt < now) {
      this.activeRefreshTokens.delete(oldRefreshToken);
      const err = new Error('Invalid or expired refresh token');
      (err as any).statusCode = 401;
      throw err;
    }

    // Invalidate old token immediately (Token Rotation)
    this.activeRefreshTokens.delete(oldRefreshToken);

    const user = await userResolver(session.userId);
    if (!user) {
      const err = new Error('User account not found');
      (err as any).statusCode = 404;
      throw err;
    }

    return this.issueTokens(user);
  }

  /**
   * Revokes an active Refresh Token on logout or data erasure.
   */
  public revokeRefreshToken(refreshToken: string): void {
    this.activeRefreshTokens.delete(refreshToken);
  }

  // Cryptographic utilities
  private async signJwt(payload: UserSessionPayload): Promise<string> {
    const header = { alg: 'HS256', typ: 'JWT' };
    const headerB64 = this.base64UrlEncode(JSON.stringify(header));
    const payloadB64 = this.base64UrlEncode(JSON.stringify(payload));
    const signature = await this.hmacSha256(`${headerB64}.${payloadB64}`, this.jwtSecret);
    return `${headerB64}.${payloadB64}.${signature}`;
  }

  private async hmacSha256(data: string, secret: string): Promise<string> {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const signatureBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(data));
      return this.arrayBufferToBase64Url(signatureBuffer);
    } else {
      // Node.js fallback
      const nodeCrypto = await import('crypto');
      return nodeCrypto.createHmac('sha256', secret).update(data).digest('base64url');
    }
  }

  private generateSecureRandomToken(): string {
    const bytes = new Uint8Array(32);
    if (typeof crypto !== 'undefined') {
      crypto.getRandomValues(bytes);
    }
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private base64UrlEncode(str: string): string {
    const enc = new TextEncoder().encode(str);
    return this.arrayBufferToBase64Url(enc.buffer);
  }

  private base64UrlDecode(b64url: string): string {
    let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    if (typeof atob !== 'undefined') {
      return atob(b64);
    } else {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
  }

  private arrayBufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i] || 0);
    }
    let base64 = typeof btoa !== 'undefined' ? btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

export const authService = new InstitutionalAuthService();
