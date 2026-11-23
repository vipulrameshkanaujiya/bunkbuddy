/**
 * BunkBuddy 2.0 — Authentication Guards & Domain Verification
 * 
 * Enforces institutional OAuth boundaries, age gates, and RBAC roles.
 */

export const INSTITUTIONAL_DOMAIN = 'aiims.edu';
export const MINIMUM_LEGAL_AGE = 13; // Statutory COPPA minimum

export type UserRole = 'STUDENT' | 'BATCH_ADMIN' | 'SUPER_ADMIN';

export interface AuthSession {
  userId: string;
  email: string;
  rollNumber?: string;
  role: UserRole;
  batchId?: string;
  isOnboarded: boolean;
  birthYear?: number;
}

/**
 * Validates that an authenticated email matches the verified AIIMS institutional domain.
 */
export function validateInstitutionalEmail(email: string): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(`@${INSTITUTIONAL_DOMAIN}`) || normalized.endsWith(`.aiims.edu`);
}

/**
 * Validates COPPA compliance: User must be at least 13 years of age.
 */
export function validateAgeGate(birthYear: number): { valid: boolean; reason?: string } {
  const currentYear = new Date().getFullYear();
  if (!birthYear || isNaN(birthYear)) {
    return { valid: false, reason: 'Birth year is required for statutory age verification.' };
  }
  const age = currentYear - birthYear;
  if (age < MINIMUM_LEGAL_AGE) {
    return { valid: false, reason: `Access restricted. Users must be at least ${MINIMUM_LEGAL_AGE} years of age.` };
  }
  return { valid: true };
}

/**
 * Server-side role authorization guard.
 */
export function assertRole(session: AuthSession, allowedRoles: UserRole[]): void {
  if (!session || !session.userId) {
    throw new Error('UNAUTHORIZED: No active authentication session.');
  }
  if (!allowedRoles.includes(session.role)) {
    throw new Error(`FORBIDDEN: Role '${session.role}' is not authorized for this action.`);
  }
}

/**
 * Batch Admin tenant isolation guard.
 * Prevents a Batch Admin from modifying or reading records outside their assigned batch.
 */
export function assertBatchScope(session: AuthSession, targetBatchId: string): void {
  assertRole(session, ['BATCH_ADMIN', 'SUPER_ADMIN']);
  if (session.role === 'SUPER_ADMIN') {
    return; // Global access permitted
  }
  if (session.batchId !== targetBatchId) {
    throw new Error('FORBIDDEN: Cross-batch administrative access is prohibited.');
  }
}
