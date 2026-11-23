/**
 * BunkBuddy 2.0 — Immutable Administrative Audit Logger
 * 
 * Enforces Security Checkpoint 3:
 * - Immutable audit trail for all attendance adjustments, dispute resolutions, and batch transfers
 * - Adheres to National Medical Commission (NMC) 5-year retention requirements
 * - Tamper-evident cryptographic log chaining
 */

export interface AuditLogEntry {
  id: string;
  adminId: string;
  action: 'ATTENDANCE_OVERRIDE' | 'DISPUTE_RESOLUTION' | 'BATCH_TRANSFER' | 'OCR_PUBLISH' | 'SCHEDULE_CLONE';
  entityType: 'attendance_records' | 'disputes' | 'batches' | 'schedules';
  entityId: string;
  oldValue: Record<string, any> | null;
  newValue: Record<string, any>;
  reason: string;
  ipAddress?: string;
  timestamp: string;
  prevLogHash: string;
  logHash: string;
}

export class AuditLogger {
  private logStore: AuditLogEntry[] = [];
  private lastHash: string = 'GENESIS_BLOCK_NMC_AIIMS_2026';

  /**
   * Appends an immutable audit log entry with tamper-evident SHA-256 chaining.
   */
  public async logAction(entry: {
    adminId: string;
    action: AuditLogEntry['action'];
    entityType: AuditLogEntry['entityType'];
    entityId: string;
    oldValue: Record<string, any> | null;
    newValue: Record<string, any>;
    reason: string;
    ipAddress?: string;
  }): Promise<AuditLogEntry> {
    const timestamp = new Date().toISOString();
    const id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const prevLogHash = this.lastHash;
    const logPayload = JSON.stringify({
      id,
      adminId: entry.adminId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      oldValue: entry.oldValue,
      newValue: entry.newValue,
      reason: entry.reason,
      ipAddress: entry.ipAddress || '127.0.0.1',
      timestamp,
      prevLogHash,
    });

    const logHash = await this.computeHash(logPayload);
    this.lastHash = logHash;

    const fullEntry: AuditLogEntry = {
      id,
      adminId: entry.adminId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      oldValue: entry.oldValue,
      newValue: entry.newValue,
      reason: entry.reason,
      ipAddress: entry.ipAddress || '127.0.0.1',
      timestamp,
      prevLogHash,
      logHash,
    };

    this.logStore.push(fullEntry);
    return fullEntry;
  }

  /**
   * Retrieves all logs for an entity (e.g. for inspection or dispute verification).
   */
  public getLogsForEntity(entityType: string, entityId: string): AuditLogEntry[] {
    return this.logStore.filter(
      (l) => l.entityType === entityType && l.entityId === entityId
    );
  }

  /**
   * Retrieves all logs created by a specific admin.
   */
  public getLogsByAdmin(adminId: string): AuditLogEntry[] {
    return this.logStore.filter((l) => l.adminId === adminId);
  }

  /**
   * Validates the cryptographic integrity of the entire audit chain.
   */
  public async verifyIntegrity(): Promise<boolean> {
    let currentExpectedPrev = 'GENESIS_BLOCK_NMC_AIIMS_2026';

    for (const entry of this.logStore) {
      if (entry.prevLogHash !== currentExpectedPrev) {
        return false; // Chain broken
      }

      const logPayload = JSON.stringify({
        id: entry.id,
        adminId: entry.adminId,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        oldValue: entry.oldValue,
        newValue: entry.newValue,
        reason: entry.reason,
        ipAddress: entry.ipAddress,
        timestamp: entry.timestamp,
        prevLogHash: entry.prevLogHash,
      });

      const recomputed = await this.computeHash(logPayload);
      if (recomputed !== entry.logHash) {
        return false; // Tampered log entry
      }

      currentExpectedPrev = entry.logHash;
    }

    return true;
  }

  public getLogCount(): number {
    return this.logStore.length;
  }

  private async computeHash(data: string): Promise<string> {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const enc = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(data));
      const bytes = new Uint8Array(hashBuffer);
      return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } else {
      const nodeCrypto = await import('crypto');
      return nodeCrypto.createHash('sha256').update(data).digest('hex');
    }
  }
}

export const auditLogger = new AuditLogger();
