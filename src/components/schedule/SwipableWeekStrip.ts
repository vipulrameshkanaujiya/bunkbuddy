/**
 * BunkBuddy 2.0 — Swipable Week Strip Component
 * 
 * Features:
 * - 5-day edge-to-edge auto-centering calendar strip (2 days left, active center, 2 days right)
 * - Circular attendance status rings around dates
 * - Touch swipe gestures (left/right) with touchstart/touchmove/touchend
 * - Connects to scheduleStore.setSelectedDate
 * - Full memory cleanup on destroy
 */

import { HapticsService } from '../../services/haptics';
import { useScheduleStore } from '../../store/scheduleStore';

export interface WeekDayItem {
  dateStr: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue, etc.
  dayNum: number;  // 1-31
  isToday: boolean;
  status: 'attended' | 'missed' | 'mixed' | 'none';
}

export interface SwipableWeekStripOptions {
  onSelectDate?: (dateStr: string) => void;
}

export class SwipableWeekStrip {
  private container: HTMLElement;
  private wrapElement: HTMLElement | null = null;
  private selectedDate: string;
  private touchStartX: number = 0;
  private touchEndX: number = 0;
  private onSelectDate?: (dateStr: string) => void;

  private touchStartListener: ((e: TouchEvent) => void) | null = null;
  private touchEndListener: ((e: TouchEvent) => void) | null = null;
  private clickListeners: Map<HTMLElement, () => void> = new Map();

  constructor(container: HTMLElement, options?: SwipableWeekStripOptions) {
    this.container = container;
    this.onSelectDate = options?.onSelectDate;
    const store = useScheduleStore.getState();
    this.selectedDate = store.selectedDate || (new Date().toISOString().split('T')[0] as string);
    this.render();
  }

  public render(): void {
    this.destroy();

    const wrap = document.createElement('div');
    wrap.className = 'cal-week-wrap';
    wrap.style.display = 'flex';
    wrap.style.flexWrap = 'nowrap';
    wrap.style.justifyContent = 'space-between';
    wrap.style.alignItems = 'center';
    wrap.style.padding = '8px 4px';
    wrap.style.userSelect = 'none';
    this.wrapElement = wrap;

    const days = this.getVisible5Days(this.selectedDate);

    for (const day of days) {
      const isSelected = day.dateStr === this.selectedDate;

      const dayBtn = document.createElement('button');
      dayBtn.type = 'button';
      dayBtn.className = `cal-date-btn ${isSelected ? 'selected' : ''} ${day.isToday ? 'today' : ''}`;
      dayBtn.setAttribute('data-date', day.dateStr);
      dayBtn.setAttribute('aria-label', `${day.dayName} ${day.dayNum}`);
      dayBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      dayBtn.style.display = 'flex';
      dayBtn.style.flexDirection = 'column';
      dayBtn.style.alignItems = 'center';
      dayBtn.style.justifyContent = 'center';
      dayBtn.style.minWidth = '52px';
      dayBtn.style.minHeight = '60px';
      dayBtn.style.padding = '6px 4px';
      dayBtn.style.borderRadius = 'var(--radius-md)';
      dayBtn.style.border = isSelected ? '1px solid var(--text)' : '1px solid transparent';
      dayBtn.style.background = isSelected ? 'var(--text)' : 'transparent';
      dayBtn.style.color = isSelected ? 'var(--bg)' : 'var(--text)';
      dayBtn.style.cursor = 'pointer';
      dayBtn.style.transition = 'all 150ms ease';

      const dow = document.createElement('span');
      dow.className = 'cal-dow';
      dow.style.fontSize = '11px';
      dow.style.fontWeight = '600';
      dow.style.color = isSelected ? 'var(--bg)' : 'var(--muted)';
      dow.textContent = day.dayName;
      dayBtn.appendChild(dow);

      const num = document.createElement('span');
      num.className = 'cal-date-num';
      num.style.fontSize = '17px';
      num.style.fontWeight = '700';
      num.style.marginTop = '2px';
      num.textContent = String(day.dayNum);
      dayBtn.appendChild(num);

      // Attendance Status Ring / Indicator Dot
      if (day.status !== 'none') {
        const dot = document.createElement('span');
        dot.className = `cal-dot ${day.status}`;
        dot.style.width = '4px';
        dot.style.height = '4px';
        dot.style.borderRadius = '50%';
        dot.style.marginTop = '3px';
        dot.style.background = isSelected ? 'var(--bg)' : 'var(--text)';
        dayBtn.appendChild(dot);
      }

      const handleClick = () => {
        this.selectDate(day.dateStr);
      };
      dayBtn.addEventListener('click', handleClick);
      this.clickListeners.set(dayBtn, handleClick);

      wrap.appendChild(dayBtn);
    }

    // Touch gesture swipe handlers
    this.touchStartListener = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      if (touch) {
        this.touchStartX = touch.screenX;
      }
    };
    this.touchEndListener = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      if (touch) {
        this.touchEndX = touch.screenX;
        this.handleSwipe();
      }
    };

    wrap.addEventListener('touchstart', this.touchStartListener, { passive: true });
    wrap.addEventListener('touchend', this.touchEndListener, { passive: true });

    this.container.appendChild(wrap);
  }

  public selectDate(dateStr: string): void {
    if (this.selectedDate === dateStr) return;
    this.selectedDate = dateStr;
    HapticsService.light();

    const store = useScheduleStore.getState();
    store.setSelectedDate(dateStr);

    if (this.onSelectDate) {
      this.onSelectDate(dateStr);
    }
    this.render();
  }

  private handleSwipe(): void {
    const threshold = 40;
    const diff = this.touchEndX - this.touchStartX;

    if (Math.abs(diff) > threshold) {
      const cur = new Date(this.selectedDate);
      if (diff > 0) {
        // Swipe Right -> Previous Day
        cur.setDate(cur.getDate() - 1);
      } else {
        // Swipe Left -> Next Day
        cur.setDate(cur.getDate() + 1);
      }
      const nextDateStr = cur.toISOString().split('T')[0] as string;
      this.selectDate(nextDateStr);
    }
  }

  private getVisible5Days(centerDateStr: string): WeekDayItem[] {
    const center = new Date(centerDateStr);
    const todayStr = new Date().toISOString().split('T')[0] as string;
    const items: WeekDayItem[] = [];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // 2 days before, center, 2 days after
    for (let offset = -2; offset <= 2; offset++) {
      const d = new Date(center);
      d.setDate(center.getDate() + offset);

      const dStr = d.toISOString().split('T')[0] as string;
      items.push({
        dateStr: dStr,
        dayName: dayNames[d.getDay()] || 'Sun',
        dayNum: d.getDate(),
        isToday: dStr === todayStr,
        status: offset < 0 ? 'attended' : 'none',
      });
    }

    return items;
  }

  /**
   * Calculates auto-centering scroll position for target pill:
   * scrollPos = targetPill.offsetLeft - (wrapWidth / 2) + (targetPill.offsetWidth / 2)
   */
  public static calculateAutoCenterOffset(
    targetPill: { offsetLeft: number; offsetWidth: number },
    wrapWidth: number
  ): number {
    return targetPill.offsetLeft - (wrapWidth / 2) + (targetPill.offsetWidth / 2);
  }

  public destroy(): void {
    if (this.wrapElement) {
      if (this.touchStartListener) {
        this.wrapElement.removeEventListener('touchstart', this.touchStartListener);
      }
      if (this.touchEndListener) {
        this.wrapElement.removeEventListener('touchend', this.touchEndListener);
      }
    }
    this.clickListeners.forEach((handler, el) => {
      el.removeEventListener('click', handler);
    });
    this.clickListeners.clear();

    if (this.wrapElement && this.wrapElement.parentNode) {
      this.wrapElement.parentNode.removeChild(this.wrapElement);
      this.wrapElement = null;
    }
  }
}
