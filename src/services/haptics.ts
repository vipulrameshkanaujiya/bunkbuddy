/**
 * BunkBuddy 2.0 — Native Haptics Service
 * 
 * Provides zero-latency tactile feedback on physical mobile devices.
 * Uses @capacitor/haptics when available, falling back to navigator.vibrate.
 */

import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export class HapticsService {
  /**
   * Light impact on standard button tap or tab switch
   */
  static async light(): Promise<void> {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(8);
      }
    }
  }

  /**
   * Medium impact on toggle flip or stepper change
   */
  static async medium(): Promise<void> {
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(15);
      }
    }
  }

  /**
   * Success notification on attendance marked or streak milestone
   */
  static async success(): Promise<void> {
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([12, 35, 12]);
      }
    }
  }

  /**
   * Warning notification when entering debarment danger zone
   */
  static async warning(): Promise<void> {
    try {
      await Haptics.notification({ type: NotificationType.Warning });
    } catch {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([20, 40, 20]);
      }
    }
  }
}
