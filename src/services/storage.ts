/**
 * BunkBuddy 2.0 — Storage Service & Offline Attendance Queue (Decision D28)
 * 
 * Uses @capacitor/preferences for non-sensitive device preferences.
 * Uses IndexedDB exclusively for the pending attendance tap queue.
 * Invariant Rule: No user PII, tokens, or raw attendance percentages stored here.
 */

import { Preferences } from '@capacitor/preferences';

export interface PendingAttendanceMutation {
  classId: string;
  status: 'PRESENT' | 'ABSENT' | 'LEAVE' | null;
  tappedAt: number;
  clientMutationId: string;
}

const PREF_PREFIX = 'bb_pref_';

export class StorageService {
  /**
   * Retrieves a non-sensitive device preference string.
   */
  static async get(key: string): Promise<string | null> {
    try {
      const { value } = await Preferences.get({ key: `${PREF_PREFIX}${key}` });
      return value;
    } catch {
      return null;
    }
  }

  /**
   * Retrieves a typed non-sensitive preference value.
   */
  static async getPreference<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key: `${PREF_PREFIX}${key}` });
      if (!value) return null;
      try {
        return JSON.parse(value) as T;
      } catch {
        return value as unknown as T;
      }
    } catch {
      return null;
    }
  }

  /**
   * Saves a non-sensitive device preference (e.g. active theme, time format).
   */
  static async set(key: string, value: string): Promise<void> {
    try {
      await Preferences.set({ key: `${PREF_PREFIX}${key}`, value });
    } catch (e) {
      console.warn('Failed to persist preference:', e);
    }
  }

  /**
   * Saves a typed non-sensitive preference value.
   */
  static async setPreference(key: string, value: any): Promise<void> {
    try {
      const valStr = typeof value === 'string' ? value : JSON.stringify(value);
      await Preferences.set({ key: `${PREF_PREFIX}${key}`, value: valStr });
    } catch (e) {
      console.warn('Failed to persist preference:', e);
    }
  }

  /**
   * Removes a stored preference.
   */
  static async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key: `${PREF_PREFIX}${key}` });
    } catch (e) {
      console.warn('Failed to remove preference:', e);
    }
  }

  /**
   * Clears all local preferences.
   */
  static async clearPreferences(): Promise<void> {
    try {
      await Preferences.clear();
      localStorage.clear();
    } catch (e) {
      console.warn('Failed to clear preferences:', e);
    }
  }
}

/**
 * Offline Attendance Queue (Decision D28)
 * Stores pending mutations locally when offline and replays upon network recovery.
 */
export class OfflineAttendanceQueue {
  private static STORAGE_KEY = 'bb_offline_mutations_v1';

  static getQueue(): PendingAttendanceMutation[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  static enqueue(mutation: PendingAttendanceMutation): void {
    const queue = this.getQueue();
    // Last tap on the same classId wins
    const filtered = queue.filter(m => m.classId !== mutation.classId);
    filtered.push(mutation);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.warn('Could not enqueue offline mutation:', e);
    }
  }

  static remove(clientMutationId: string): void {
    const queue = this.getQueue().filter(m => m.clientMutationId !== clientMutationId);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(queue));
  }

  static clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  static count(): number {
    return this.getQueue().length;
  }
}
