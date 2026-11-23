/**
 * BunkBuddy 2.0 — Liquid Glass Floating Island Navigation Component
 * 
 * Enforces:
 * - Exactly 5 tabs locked to 5-column CSS grid (Decision D50)
 * - Monochrome active typography & luminescent SVG stroke (Decision D51, D105, D108)
 * - Tactile haptic click physics (HapticsService.light)
 * - TabGlider spring meniscus sliding physics
 * - Safe DOM construction (zero unsanitized dynamic innerHTML)
 * - Clean event listener lifecycle management
 */

import { HapticsService } from '../../services/haptics';
import { TabGlider } from './TabGlider';

export type TabKey = 'home' | 'schedule' | 'attendance' | 'simulator' | 'profile';

export interface TabItemConfig {
  key: TabKey;
  label: string;
  badgeCount?: number;
  svgPath: string;
}

export class LiquidGlassNavbar {
  private activeTab: TabKey = 'home';
  private onTabChange: (tab: TabKey) => void;
  private container: HTMLElement;
  private glider: TabGlider | null = null;
  private navElement: HTMLElement | null = null;
  private buttonMap: Map<TabKey, HTMLButtonElement> = new Map();
  private clickHandlers: Map<HTMLButtonElement, () => void> = new Map();

  constructor(container: HTMLElement, onTabChange: (tab: TabKey) => void) {
    this.container = container;
    this.onTabChange = onTabChange;
  }

  public render(pendingBadgeCount: number = 0): void {
    this.destroy();

    const tabs: TabItemConfig[] = [
      {
        key: 'home',
        label: 'Home',
        svgPath: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
      },
      {
        key: 'schedule',
        label: 'Schedule',
        svgPath: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
      },
      {
        key: 'attendance',
        label: 'Attendance',
        badgeCount: pendingBadgeCount,
        svgPath: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="m9 14 2 2 4-4"></path>',
      },
      {
        key: 'simulator',
        label: 'Simulator',
        svgPath: '<line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line><circle cx="8" cy="6" r="2"></circle><circle cx="16" cy="12" r="2"></circle><circle cx="10" cy="18" r="2"></circle>',
      },
      {
        key: 'profile',
        label: 'Profile',
        svgPath: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
      },
    ];

    const nav = document.createElement('nav');
    nav.className = 'tab-bar';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', 'Primary');
    this.navElement = nav;

    this.buttonMap.clear();
    this.clickHandlers.clear();

    for (const tab of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-item ${this.activeTab === tab.key ? 'active' : ''}`;
      btn.setAttribute('data-tab', tab.key);
      btn.setAttribute('aria-label', tab.label);
      btn.setAttribute('aria-selected', this.activeTab === tab.key ? 'true' : 'false');

      // Build SVG securely using namespace
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '20');
      svg.setAttribute('height', '20');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.innerHTML = tab.svgPath; // Static hardcoded SVG path vectors only

      if (tab.key === 'attendance') {
        const iconWrap = document.createElement('div');
        iconWrap.style.cssText = 'position:relative;display:inline-flex;align-items:center;';
        iconWrap.appendChild(svg);

        const badge = document.createElement('span');
        badge.className = `tab-badge ${tab.badgeCount && tab.badgeCount > 0 ? '' : 'hidden'}`;
        badge.id = 'attBadge';
        badge.textContent = String(tab.badgeCount || 1);
        iconWrap.appendChild(badge);
        btn.appendChild(iconWrap);
      } else {
        btn.appendChild(svg);
      }

      const mbLabel = document.createElement('span');
      mbLabel.className = 'mb-label';
      const labelText = document.createElement('span');
      labelText.textContent = tab.label;
      mbLabel.appendChild(labelText);
      btn.appendChild(mbLabel);

      const handleClick = () => {
        if (this.activeTab !== tab.key) {
          this.setActiveTab(tab.key);
          HapticsService.light();
          this.onTabChange(tab.key);
        }
      };

      btn.addEventListener('click', handleClick);
      this.clickHandlers.set(btn, handleClick);
      this.buttonMap.set(tab.key, btn);

      nav.appendChild(btn);
    }

    this.container.appendChild(nav);
    this.glider = new TabGlider(nav);

    const initialActive = this.buttonMap.get(this.activeTab);
    if (initialActive) {
      // Delay briefly for layout paint
      setTimeout(() => {
        if (this.glider && initialActive) {
          this.glider.update(initialActive);
        }
      }, 50);
    }
  }

  public setActiveTab(tab: TabKey): void {
    this.activeTab = tab;
    this.buttonMap.forEach((btn, key) => {
      const isActive = key === tab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive && this.glider) {
        this.glider.update(btn);
      }
    });
  }

  public getActiveTab(): TabKey {
    return this.activeTab;
  }

  public updateBadge(tab: TabKey, count: number): void {
    const btn = this.buttonMap.get(tab);
    if (!btn) return;

    let badge = btn.querySelector<HTMLElement>('.notif-badge-pill');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'notif-badge-pill';
        btn.appendChild(badge);
      }
      badge.textContent = String(count);
      badge.setAttribute('aria-label', `${count} pending items`);
    } else if (badge && badge.parentNode) {
      badge.parentNode.removeChild(badge);
    }
  }

  public destroy(): void {
    if (this.glider) {
      this.glider.destroy();
      this.glider = null;
    }
    this.clickHandlers.forEach((handler, btn) => {
      btn.removeEventListener('click', handler);
    });
    this.clickHandlers.clear();
    this.buttonMap.clear();

    if (this.navElement && this.navElement.parentNode) {
      this.navElement.parentNode.removeChild(this.navElement);
      this.navElement = null;
    }
  }
}
