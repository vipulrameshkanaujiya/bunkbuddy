/**
 * BunkBuddy 2.0 — Auto-Present Toggle Component
 * 
 * Features:
 * - Quick toggle for auto-present marking on the Home tab
 * - Connects to attendanceStore.autoPresentEnabled & StorageService
 * - iOS-style tactile switch with haptic feedback
 * - Safe DOM text nodes & clean teardown
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';
import { attendanceStore } from '../../store/attendanceStore';

export class AutoPresentToggle {
  private container: HTMLElement;
  private rootElement: HTMLElement | null = null;
  private switchBtn: HTMLButtonElement | null = null;
  private clickHandler: (() => void) | null = null;
  private unsubscribe: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public render(): void {
    this.destroy();

    const row = document.createElement('div');
    row.className = 'toggle-row';
    this.rootElement = row;

    const textWrap = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'toggle-title';
    title.textContent = 'Auto-present';
    textWrap.appendChild(title);

    const sub = document.createElement('span');
    sub.className = 'toggle-sub';
    sub.textContent = 'Marks past classes present automatically';
    textWrap.appendChild(sub);
    row.appendChild(textWrap);

    const isEnabled = attendanceStore.getState().autoPresentEnabled;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'switch-btn apple-switch';
    btn.id = 'autoPresentSwitch';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', isEnabled ? 'true' : 'false');
    btn.setAttribute('aria-label', 'Toggle Auto-present');
    this.switchBtn = btn;

    const knob = document.createElement('span');
    knob.className = 'switch-knob apple-switch-knob';
    knob.id = 'autoPresentKnob';
    btn.appendChild(knob);
    row.appendChild(btn);

    this.clickHandler = () => {
      const current = attendanceStore.getState().autoPresentEnabled;
      const next = !current;
      attendanceStore.getState().setAutoPresent(next);
      StorageService.setPreference('auto_present', next);
      HapticsService.light();
      this.updateState(next);
    };
    btn.addEventListener('click', this.clickHandler);

    // Sync with attendanceStore
    this.unsubscribe = attendanceStore.subscribe((state) => {
      this.updateState(state.autoPresentEnabled);
    });

    this.container.appendChild(row);
  }

  private updateState(enabled: boolean): void {
    if (this.switchBtn) {
      this.switchBtn.setAttribute('aria-checked', enabled ? 'true' : 'false');
    }
  }

  public destroy(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    if (this.switchBtn && this.clickHandler) {
      this.switchBtn.removeEventListener('click', this.clickHandler);
      this.clickHandler = null;
    }
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.switchBtn = null;
  }
}
