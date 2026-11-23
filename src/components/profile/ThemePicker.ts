/**
 * BunkBuddy 2.0 — Theme Picker Component
 * 
 * Features:
 * - Segmented selection: System, Light, Dark
 * - Native View Transitions API circular ripple transition
 * - Persists theme preference via StorageService
 * - Clean event listener management
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';

export type AppTheme = 'system' | 'light' | 'dark';

export interface ThemePickerOptions {
  onThemeChange?: (theme: AppTheme) => void;
}

export class ThemePicker {
  private container: HTMLElement;
  private currentTheme: AppTheme = 'system';
  private rootElement: HTMLElement | null = null;
  private onThemeChange?: (theme: AppTheme) => void;

  constructor(container: HTMLElement, options?: ThemePickerOptions) {
    this.container = container;
    this.onThemeChange = options?.onThemeChange;
    this.initTheme();
    this.render();
  }

  private async initTheme(): Promise<void> {
    const saved = await StorageService.getPreference<AppTheme>('theme');
    if (saved && (saved === 'system' || saved === 'light' || saved === 'dark')) {
      this.currentTheme = saved;
      this.applyTheme(saved, false);
      this.render();
    }
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = 'glass-card theme-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '12px';
    this.rootElement = card;

    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.style.fontSize = '15px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Appearance';
    head.appendChild(title);
    card.appendChild(head);

    // Segmented theme control
    const seg = document.createElement('div');
    seg.className = 'glass-segmented';
    seg.style.display = 'grid';
    seg.style.gridTemplateColumns = 'repeat(3, 1fr)';
    seg.style.gap = '4px';
    seg.style.padding = '3px';
    seg.style.borderRadius = 'var(--radius-pill)';
    seg.style.background = 'var(--surface-subtle)';
    seg.style.border = '1px solid var(--border)';

    const themes: { key: AppTheme; label: string }[] = [
      { key: 'system', label: 'System' },
      { key: 'light', label: 'Light' },
      { key: 'dark', label: 'Dark' },
    ];

    for (const t of themes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seg-btn ${this.currentTheme === t.key ? 'active' : ''}`;
      btn.style.minHeight = '36px';
      btn.style.borderRadius = 'var(--radius-pill)';
      btn.style.border = 'none';
      btn.style.background = this.currentTheme === t.key ? 'var(--card)' : 'transparent';
      btn.style.color = this.currentTheme === t.key ? 'var(--text)' : 'var(--muted)';
      btn.style.fontWeight = this.currentTheme === t.key ? '700' : '500';
      btn.style.fontSize = '12px';
      btn.style.cursor = 'pointer';
      btn.style.boxShadow = this.currentTheme === t.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none';
      btn.textContent = t.label;

      btn.addEventListener('click', (e) => {
        if (this.currentTheme !== t.key) {
          this.setTheme(t.key, e);
        }
      });

      seg.appendChild(btn);
    }

    card.appendChild(seg);
    this.container.appendChild(card);
  }

  public setTheme(theme: AppTheme, event?: MouseEvent): void {
    this.currentTheme = theme;
    HapticsService.light();

    // Check View Transitions API support
    const doc = document as any;
    if (doc.startViewTransition && event) {
      const x = event.clientX;
      const y = event.clientY;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = doc.startViewTransition(() => {
        this.applyTheme(theme, true);
        this.render();
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 350,
            easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      }).catch(() => {
        this.applyTheme(theme, true);
        this.render();
      });
    } else {
      this.applyTheme(theme, true);
      this.render();
    }

    if (this.onThemeChange) {
      this.onThemeChange(theme);
    }
  }

  private applyTheme(theme: AppTheme, persist: boolean): void {
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    if (persist) {
      StorageService.setPreference('theme', theme);
    }
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
  }
}
