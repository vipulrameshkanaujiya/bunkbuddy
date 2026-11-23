/**
 * BunkBuddy 2.0 — Typed REST API Client
 * 
 * Invariants:
 * - Prefix all public endpoints with /api/v1/ (Decision D23, D27)
 * - Nouns, not verbs
 * - Structured RFC 7807 error format: { error: { code, message, details } }
 */

import { Network } from '@capacitor/network';
import { OfflineAttendanceQueue } from './storage';

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiService {
  private static BASE_URL = '/api/v1';

  /**
   * Universal fetch wrapper with timeout and network status inspection
   */
  static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const status = await Network.getStatus();
    if (!status.connected) {
      throw new Error('OFFLINE: No active internet connection available.');
    }

    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${this.BASE_URL}${cleanEndpoint}`;

    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorData: ApiErrorResponse;
        try {
          errorData = await response.json();
        } catch {
          errorData = {
            error: {
              code: `HTTP_${response.status}`,
              message: response.statusText || 'Unknown network error',
            },
          };
        }
        throw new Error(`[${errorData.error.code}] ${errorData.error.message}`);
      }

      return (await response.json()) as T;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Synchronizes queued offline attendance marks upon connection recovery
   */
  static async syncOfflineQueue(): Promise<{ synced: number; failed: number }> {
    const queue = OfflineAttendanceQueue.getQueue();
    if (queue.length === 0) return { synced: 0, failed: 0 };

    let synced = 0;
    let failed = 0;

    for (const item of queue) {
      try {
        await this.request('/attendance', {
          method: 'POST',
          body: JSON.stringify({
            class_id: item.classId,
            status: item.status,
            client_mutation_id: item.clientMutationId,
          }),
        });
        OfflineAttendanceQueue.remove(item.clientMutationId);
        synced++;
      } catch {
        failed++;
      }
    }

    return { synced, failed };
  }
}
