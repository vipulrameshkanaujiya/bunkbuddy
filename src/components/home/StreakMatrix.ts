/**
 * BunkBuddy 2.0 — Streak Matrix Component
 * 
 * Features:
 * - 4-day upward attendance strip (Sun–Wed)
 * - Flame heading with streak count
 * - Chess.com style celebratory modal popup with haptic feedback
 * - Strict DOM text node construction (zero unsanitized dynamic innerHTML)
 * - Clean teardown lifecycle
 */

import { HapticsService } from '../../services/haptics';

export interface StreakDay {
  dayLabel: string;
  dateNum: number;
  status: 'checked' | 'today' | 'missed' | 'upcoming';
}

export interface StreakMatrixOptions {
  streakCount?: number;
  days?: StreakDay[];
  onOpenCelebration?: () => void;
}

export class StreakMatrix {
  private container: HTMLElement;
  private streakCount: number = 19;
  private days: StreakDay[] = [
    { dayLabel: 'Sun', dateNum: 25, status: 'checked' },
    { dayLabel: 'Mon', dateNum: 26, status: 'checked' },
    { dayLabel: 'Tue', dateNum: 27, status: 'checked' },
    { dayLabel: 'Wed', dateNum: 28, status: 'today' },
  ];
  private cardElement: HTMLElement | null = null;
  private modalElement: HTMLElement | null = null;
  private cardClickHandler: (() => void) | null = null;
  private modalCloseHandler: (() => void) | null = null;

  constructor(container: HTMLElement, options?: StreakMatrixOptions) {
    this.container = container;
    if (options?.streakCount !== undefined) this.streakCount = options.streakCount;
    if (options?.days) this.days = options.days;
    this.render();
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('div');
    card.className = 'streak-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${this.streakCount} Day Attendance Streak`);
    this.cardElement = card;

    const innerRow = document.createElement('div');
    innerRow.className = 'streak-inner-row';
    innerRow.style.display = 'flex';
    innerRow.style.alignItems = 'center';
    innerRow.style.justifyContent = 'space-between';
    innerRow.style.width = '100%';

    // Left: Week strip (4 days)
    const weekStrip = document.createElement('div');
    weekStrip.className = 'streak-week-strip';
    weekStrip.style.display = 'flex';
    weekStrip.style.alignItems = 'center';
    weekStrip.style.gap = '8px';

    for (const day of this.days) {
      const dayItem = document.createElement('div');
      dayItem.className = 'streak-day-item';
      dayItem.style.display = 'flex';
      dayItem.style.flexDirection = 'column';
      dayItem.style.alignItems = 'center';
      dayItem.style.gap = '4px';

      const label = document.createElement('span');
      label.className = 'streak-day-label';
      label.textContent = day.dayLabel;
      dayItem.appendChild(label);

      const pill = document.createElement('div');
      pill.className = `streak-day-pill ${day.status}`;
      pill.style.width = '42px';
      pill.style.height = '42px';
      pill.style.display = 'flex';
      pill.style.alignItems = 'center';
      pill.style.justifyContent = 'center';
      if (day.status === 'checked') {
        pill.textContent = '✓';
      } else {
        pill.textContent = String(day.dateNum);
      }
      dayItem.appendChild(pill);
      weekStrip.appendChild(dayItem);
    }
    innerRow.appendChild(weekStrip);

    // Right: Large Heading with Flame Icon & Streak count
    const headingRight = document.createElement('div');
    headingRight.className = 'streak-heading-right';
    headingRight.style.display = 'flex';
    headingRight.style.alignItems = 'center';
    headingRight.style.gap = '8px';

    const flameSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    flameSvg.setAttribute('class', 'flame-svg-large');
    flameSvg.setAttribute('width', '28');
    flameSvg.setAttribute('height', '28');
    flameSvg.setAttribute('viewBox', '0 0 24 24');
    flameSvg.setAttribute('fill', 'none');
    flameSvg.setAttribute('stroke', 'currentColor');
    flameSvg.setAttribute('stroke-width', '2');
    flameSvg.setAttribute('stroke-linecap', 'round');
    flameSvg.setAttribute('stroke-linejoin', 'round');
    flameSvg.setAttribute('aria-hidden', 'true');
    flameSvg.innerHTML = '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>';
    headingRight.appendChild(flameSvg);

    const numVal = document.createElement('h2');
    numVal.className = 'streak-num-val';
    numVal.textContent = String(this.streakCount);
    headingRight.appendChild(numVal);

    innerRow.appendChild(headingRight);
    card.appendChild(innerRow);

    this.cardClickHandler = () => {
      HapticsService.medium();
      this.openCelebrationModal();
    };
    card.addEventListener('click', this.cardClickHandler);

    this.container.appendChild(card);
  }

  public openCelebrationModal(): void {
    if (this.modalElement) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'streakModalTitle');

    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';
    dialog.style.textAlign = 'center';

    const flameIcon = document.createElement('div');
    flameIcon.style.fontSize = '48px';
    flameIcon.style.marginBottom = '12px';
    flameIcon.textContent = '🔥';
    dialog.appendChild(flameIcon);

    const title = document.createElement('h3');
    title.id = 'streakModalTitle';
    title.style.fontSize = '20px';
    title.style.fontWeight = '700';
    title.style.margin = '0 0 8px 0';
    title.textContent = `${this.streakCount} Day Streak!`;
    dialog.appendChild(title);

    const desc = document.createElement('p');
    desc.style.fontSize = '14px';
    desc.style.color = 'var(--muted)';
    desc.style.margin = '0 0 20px 0';
    desc.style.lineHeight = '1.4';
    desc.textContent = `You've attended all scheduled clinical postings and theory lectures consistently. Keep it up for MBBS exam eligibility!`;
    dialog.appendChild(desc);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.textContent = 'Keep Going';
    dialog.appendChild(closeBtn);

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
    this.modalElement = backdrop;

    this.modalCloseHandler = () => {
      HapticsService.light();
      this.closeCelebrationModal();
    };

    closeBtn.addEventListener('click', this.modalCloseHandler);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.closeCelebrationModal();
      }
    });
  }

  public closeCelebrationModal(): void {
    if (this.modalElement && this.modalElement.parentNode) {
      this.modalElement.parentNode.removeChild(this.modalElement);
      this.modalElement = null;
    }
    this.modalCloseHandler = null;
  }

  public updateStreak(count: number, days?: StreakDay[]): void {
    this.streakCount = count;
    if (days) this.days = days;
    this.render();
  }

  public destroy(): void {
    this.closeCelebrationModal();
    if (this.cardElement && this.cardClickHandler) {
      this.cardElement.removeEventListener('click', this.cardClickHandler);
      this.cardClickHandler = null;
    }
    if (this.cardElement && this.cardElement.parentNode) {
      this.cardElement.parentNode.removeChild(this.cardElement);
      this.cardElement = null;
    }
  }
}
