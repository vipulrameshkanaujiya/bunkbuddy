/**
 * BunkBuddy 2.0 — Preferences Card Component
 * 
 * Features:
 * - 12-Hour vs 24-Hour clock format toggle
 * - Birthday broadcast privacy switch (DPDP compliance)
 * - Auto-present past classes switch
 * - Clear local cache button
 * - Tactile haptic feedback on toggle
 * - Safe event listener teardown
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';

export interface PreferencesCardOptions {
  is24Hour?: boolean;
  birthdayBroadcast?: boolean;
  autoPresent?: boolean;
  onTimeFormatChange?: (is24Hour: boolean) => void;
  onPrivacyChange?: (birthdayBroadcast: boolean) => void;
  onAutoPresentChange?: (autoPresent: boolean) => void;
  onCacheCleared?: () => void;
}

export class PreferencesCard {
  private container: HTMLElement;
  private is24Hour: boolean = false;
  private birthdayBroadcast: boolean = false;
  private autoPresent: boolean = true;
  private rootElement: HTMLElement | null = null;

  private onTimeFormatChange?: (is24Hour: boolean) => void;
  private onPrivacyChange?: (birthdayBroadcast: boolean) => void;
  private onAutoPresentChange?: (autoPresent: boolean) => void;
  private onCacheCleared?: () => void;

  constructor(container: HTMLElement, options?: PreferencesCardOptions) {
    this.container = container;
    if (options?.is24Hour !== undefined) this.is24Hour = options.is24Hour;
    if (options?.birthdayBroadcast !== undefined) this.birthdayBroadcast = options.birthdayBroadcast;
    if (options?.autoPresent !== undefined) this.autoPresent = options.autoPresent;

    this.onTimeFormatChange = options?.onTimeFormatChange;
    this.onPrivacyChange = options?.onPrivacyChange;
    this.onAutoPresentChange = options?.onAutoPresentChange;
    this.onCacheCleared = options?.onCacheCleared;

    this.loadPersistedPreferences();
    this.render();
  }

  private async loadPersistedPreferences(): Promise<void> {
    const timePref = await StorageService.getPreference<string>('time_format');
    if (timePref === '24h') {
      this.is24Hour = true;
      if (this.rootElement) this.render();
    }
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = 'glass-card preferences-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '16px';
    this.rootElement = card;

    const title = document.createElement('h3');
    title.style.fontSize = '15px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'App Preferences';
    card.appendChild(title);

    // Row 1: Time Format (12h vs 24h)
    const timeRow = document.createElement('div');
    timeRow.style.display = 'flex';
    timeRow.style.justifyContent = 'space-between';
    timeRow.style.alignItems = 'center';

    const timeInfo = document.createElement('div');
    const timeLabel = document.createElement('div');
    timeLabel.style.fontSize = '13px';
    timeLabel.style.fontWeight = '600';
    timeLabel.textContent = 'Clock Format';
    timeInfo.appendChild(timeLabel);

    const timeSub = document.createElement('div');
    timeSub.style.fontSize = '11px';
    timeSub.style.color = 'var(--muted)';
    timeSub.textContent = 'Schedule and lecture timings';
    timeInfo.appendChild(timeSub);
    timeRow.appendChild(timeInfo);

    const timeSeg = document.createElement('div');
    timeSeg.className = 'glass-segmented';
    timeSeg.style.display = 'flex';
    timeSeg.style.gap = '2px';
    timeSeg.style.padding = '2px';
    timeSeg.style.borderRadius = 'var(--radius-pill)';
    timeSeg.style.background = 'var(--surface-subtle)';

    const btn12 = document.createElement('button');
    btn12.type = 'button';
    btn12.className = `seg-btn ${!this.is24Hour ? 'active' : ''}`;
    btn12.style.padding = '4px 10px';
    btn12.style.minHeight = '32px';
    btn12.style.fontSize = '12px';
    btn12.style.borderRadius = 'var(--radius-pill)';
    btn12.style.border = 'none';
    btn12.style.background = !this.is24Hour ? 'var(--card)' : 'transparent';
    btn12.style.color = !this.is24Hour ? 'var(--text)' : 'var(--muted)';
    btn12.style.fontWeight = !this.is24Hour ? '700' : '500';
    btn12.style.cursor = 'pointer';
    btn12.textContent = '12h';
    btn12.addEventListener('click', () => {
      if (this.is24Hour) {
        this.is24Hour = false;
        HapticsService.light();
        StorageService.setPreference('time_format', '12h');
        if (this.onTimeFormatChange) this.onTimeFormatChange(false);
        this.render();
      }
    });
    timeSeg.appendChild(btn12);

    const btn24 = document.createElement('button');
    btn24.type = 'button';
    btn24.className = `seg-btn ${this.is24Hour ? 'active' : ''}`;
    btn24.style.padding = '4px 10px';
    btn24.style.minHeight = '32px';
    btn24.style.fontSize = '12px';
    btn24.style.borderRadius = 'var(--radius-pill)';
    btn24.style.border = 'none';
    btn24.style.background = this.is24Hour ? 'var(--card)' : 'transparent';
    btn24.style.color = this.is24Hour ? 'var(--text)' : 'var(--muted)';
    btn24.style.fontWeight = this.is24Hour ? '700' : '500';
    btn24.style.cursor = 'pointer';
    btn24.textContent = '24h';
    btn24.addEventListener('click', () => {
      if (!this.is24Hour) {
        this.is24Hour = true;
        HapticsService.light();
        StorageService.setPreference('time_format', '24h');
        if (this.onTimeFormatChange) this.onTimeFormatChange(true);
        this.render();
      }
    });
    timeSeg.appendChild(btn24);
    timeRow.appendChild(timeSeg);
    card.appendChild(timeRow);

    // Row 2: Birthday Broadcast Privacy Switch
    const bdayRow = document.createElement('div');
    bdayRow.style.display = 'flex';
    bdayRow.style.justifyContent = 'space-between';
    bdayRow.style.alignItems = 'center';

    const bdayInfo = document.createElement('div');
    const bdayLabel = document.createElement('div');
    bdayLabel.style.fontSize = '13px';
    bdayLabel.style.fontWeight = '600';
    bdayLabel.textContent = 'Birthday Broadcast';
    bdayInfo.appendChild(bdayLabel);

    const bdaySub = document.createElement('div');
    bdaySub.style.fontSize = '11px';
    bdaySub.style.color = 'var(--muted)';
    bdaySub.textContent = 'Share birthday card with MBBS batch';
    bdayInfo.appendChild(bdaySub);
    bdayRow.appendChild(bdayInfo);

    const bdaySwitch = document.createElement('button');
    bdaySwitch.type = 'button';
    bdaySwitch.role = 'switch';
    bdaySwitch.setAttribute('aria-checked', this.birthdayBroadcast ? 'true' : 'false');
    bdaySwitch.style.width = '44px';
    bdaySwitch.style.height = '26px';
    bdaySwitch.style.borderRadius = 'var(--radius-pill)';
    bdaySwitch.style.background = this.birthdayBroadcast ? 'var(--text)' : 'var(--border-strong)';
    bdaySwitch.style.border = 'none';
    bdaySwitch.style.position = 'relative';
    bdaySwitch.style.cursor = 'pointer';
    bdaySwitch.style.transition = 'background 200ms ease';

    const knob = document.createElement('span');
    knob.style.width = '20px';
    knob.style.height = '20px';
    knob.style.borderRadius = '50%';
    knob.style.background = 'var(--bg)';
    knob.style.position = 'absolute';
    knob.style.top = '3px';
    knob.style.left = this.birthdayBroadcast ? '21px' : '3px';
    knob.style.transition = 'left 200ms ease';
    bdaySwitch.appendChild(knob);

    bdaySwitch.addEventListener('click', () => {
      this.birthdayBroadcast = !this.birthdayBroadcast;
      HapticsService.light();
      StorageService.setPreference('birthday_broadcast', this.birthdayBroadcast);
      if (this.onPrivacyChange) this.onPrivacyChange(this.birthdayBroadcast);
      this.render();
    });
    bdayRow.appendChild(bdaySwitch);
    card.appendChild(bdayRow);

    // Row 3: Auto-present Past Classes
    const autoPresentRow = document.createElement('div');
    autoPresentRow.style.display = 'flex';
    autoPresentRow.style.justifyContent = 'space-between';
    autoPresentRow.style.alignItems = 'center';

    const autoInfo = document.createElement('div');
    const autoLabel = document.createElement('div');
    autoLabel.style.fontSize = '13px';
    autoLabel.style.fontWeight = '600';
    autoLabel.textContent = 'Auto-Present';
    autoInfo.appendChild(autoLabel);

    const autoSub = document.createElement('div');
    autoSub.style.fontSize = '11px';
    autoSub.style.color = 'var(--muted)';
    autoSub.textContent = 'Marks past scheduled classes present';
    autoInfo.appendChild(autoSub);
    autoPresentRow.appendChild(autoInfo);

    const autoSwitch = document.createElement('button');
    autoSwitch.type = 'button';
    autoSwitch.role = 'switch';
    autoSwitch.setAttribute('aria-checked', this.autoPresent ? 'true' : 'false');
    autoSwitch.style.width = '44px';
    autoSwitch.style.height = '26px';
    autoSwitch.style.borderRadius = 'var(--radius-pill)';
    autoSwitch.style.background = this.autoPresent ? 'var(--text)' : 'var(--border-strong)';
    autoSwitch.style.border = 'none';
    autoSwitch.style.position = 'relative';
    autoSwitch.style.cursor = 'pointer';
    autoSwitch.style.transition = 'background 200ms ease';

    const autoKnob = document.createElement('span');
    autoKnob.style.width = '20px';
    autoKnob.style.height = '20px';
    autoKnob.style.borderRadius = '50%';
    autoKnob.style.background = 'var(--bg)';
    autoKnob.style.position = 'absolute';
    autoKnob.style.top = '3px';
    autoKnob.style.left = this.autoPresent ? '21px' : '3px';
    autoKnob.style.transition = 'left 200ms ease';
    autoSwitch.appendChild(autoKnob);

    autoSwitch.addEventListener('click', () => {
      this.autoPresent = !this.autoPresent;
      HapticsService.light();
      StorageService.setPreference('auto_present', this.autoPresent);
      if (this.onAutoPresentChange) this.onAutoPresentChange(this.autoPresent);
      this.render();
    });
    autoPresentRow.appendChild(autoSwitch);
    card.appendChild(autoPresentRow);

    // Row 3: Clear Local Cache
    const cacheRow = document.createElement('div');
    cacheRow.style.display = 'flex';
    cacheRow.style.justifyContent = 'space-between';
    cacheRow.style.alignItems = 'center';
    cacheRow.style.paddingTop = '6px';
    cacheRow.style.borderTop = '1px solid var(--border)';

    const cacheInfo = document.createElement('div');
    const cacheLabel = document.createElement('div');
    cacheLabel.style.fontSize = '13px';
    cacheLabel.style.fontWeight = '600';
    cacheLabel.textContent = 'Local Offline Cache';
    cacheInfo.appendChild(cacheLabel);

    const cacheSub = document.createElement('div');
    cacheSub.style.fontSize = '11px';
    cacheSub.style.color = 'var(--muted)';
    cacheSub.textContent = 'Purge stored schedules & timetable mirror';
    cacheInfo.appendChild(cacheSub);
    cacheRow.appendChild(cacheInfo);

    const clearCacheBtn = document.createElement('button');
    clearCacheBtn.type = 'button';
    clearCacheBtn.className = 'btn-secondary';
    clearCacheBtn.style.minHeight = '36px';
    clearCacheBtn.style.padding = '4px 12px';
    clearCacheBtn.style.fontSize = '12px';
    clearCacheBtn.textContent = 'Purge Cache';
    clearCacheBtn.addEventListener('click', async () => {
      await StorageService.clearPreferences();
      HapticsService.medium();
      clearCacheBtn.textContent = 'Cleared ✓';
      setTimeout(() => {
        if (clearCacheBtn) clearCacheBtn.textContent = 'Purge Cache';
      }, 1500);
      if (this.onCacheCleared) this.onCacheCleared();
    });
    cacheRow.appendChild(clearCacheBtn);
    card.appendChild(cacheRow);

    this.container.appendChild(card);
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
  }
}
