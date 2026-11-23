/**
 * BunkBuddy 2.0 — Month Calendar Component
 * 
 * Features:
 * - 7-column full-month grid with day headers
 * - Month & Year navigation (min 44x44px touch targets)
 * - Safe DOM text node construction
 * - Date selection bound to scheduleStore
 * - Clean event listener management
 */

import { HapticsService } from '../../services/haptics';
import { useScheduleStore } from '../../store/scheduleStore';

export interface MonthCalendarOptions {
  initialDate?: string; // YYYY-MM-DD
  onSelectDate?: (dateStr: string) => void;
}

export class MonthCalendar {
  private container: HTMLElement;
  private currentYear: number;
  private currentMonth: number; // 0-11
  private selectedDateStr: string;
  private rootElement: HTMLElement | null = null;
  private onSelectDate?: (dateStr: string) => void;

  private prevBtnHandler: (() => void) | null = null;
  private nextBtnHandler: (() => void) | null = null;
  private dayClickHandlers: Map<HTMLElement, () => void> = new Map();

  constructor(container: HTMLElement, options?: MonthCalendarOptions) {
    this.container = container;
    this.onSelectDate = options?.onSelectDate;

    const baseDate = options?.initialDate ? new Date(options.initialDate) : new Date();
    this.currentYear = baseDate.getFullYear();
    this.currentMonth = baseDate.getMonth();
    this.selectedDateStr = baseDate.toISOString().split('T')[0] as string;

    this.render();
  }

  public render(): void {
    this.destroy();

    const root = document.createElement('div');
    root.className = 'month-calendar-widget';
    root.style.display = 'flex';
    root.style.flexDirection = 'column';
    root.style.gap = '12px';
    this.rootElement = root;

    // Month Navigation Header
    const navHeader = document.createElement('div');
    navHeader.style.display = 'flex';
    navHeader.style.alignItems = 'center';
    navHeader.style.justifyContent = 'space-between';
    navHeader.style.padding = '0 4px';

    const monthTitle = document.createElement('h3');
    monthTitle.style.fontSize = '16px';
    monthTitle.style.fontWeight = '700';
    monthTitle.style.margin = '0';
    monthTitle.textContent = this.getMonthYearTitle();
    navHeader.appendChild(monthTitle);

    const btnGroup = document.createElement('div');
    btnGroup.style.display = 'flex';
    btnGroup.style.gap = '6px';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn-secondary';
    prevBtn.style.minWidth = '44px';
    prevBtn.style.minHeight = '44px';
    prevBtn.style.padding = '0';
    prevBtn.setAttribute('aria-label', 'Previous Month');
    prevBtn.textContent = '‹';
    this.prevBtnHandler = () => this.navigateMonth(-1);
    prevBtn.addEventListener('click', this.prevBtnHandler);
    btnGroup.appendChild(prevBtn);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-secondary';
    nextBtn.style.minWidth = '44px';
    nextBtn.style.minHeight = '44px';
    nextBtn.style.padding = '0';
    nextBtn.setAttribute('aria-label', 'Next Month');
    nextBtn.textContent = '›';
    this.nextBtnHandler = () => this.navigateMonth(1);
    nextBtn.addEventListener('click', this.nextBtnHandler);
    btnGroup.appendChild(nextBtn);

    navHeader.appendChild(btnGroup);
    root.appendChild(navHeader);

    // Day of Week Header row (Sun - Sat)
    const dowGrid = document.createElement('div');
    dowGrid.style.display = 'grid';
    dowGrid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    dowGrid.style.textAlign = 'center';
    dowGrid.style.fontSize = '11px';
    dowGrid.style.fontWeight = '600';
    dowGrid.style.color = 'var(--muted)';
    dowGrid.style.marginBottom = '4px';

    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (const dLabel of dayLabels) {
      const dEl = document.createElement('span');
      dEl.textContent = dLabel;
      dowGrid.appendChild(dEl);
    }
    root.appendChild(dowGrid);

    // Days Grid
    const daysGrid = document.createElement('div');
    daysGrid.style.display = 'grid';
    daysGrid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    daysGrid.style.gap = '4px';

    const firstDayIndex = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const todayStr = new Date().toISOString().split('T')[0];

    // Padding empty cells
    for (let i = 0; i < firstDayIndex; i++) {
      const empty = document.createElement('div');
      empty.style.height = '40px';
      daysGrid.appendChild(empty);
    }

    // Month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = dateStr === this.selectedDateStr;
      const isToday = dateStr === todayStr;

      const dayCell = document.createElement('button');
      dayCell.type = 'button';
      dayCell.style.width = '100%';
      dayCell.style.height = '40px';
      dayCell.style.borderRadius = '50%';
      dayCell.style.border = isSelected ? '1px solid var(--text)' : isToday ? '1px solid var(--border-strong)' : 'none';
      dayCell.style.background = isSelected ? 'var(--text)' : 'transparent';
      dayCell.style.color = isSelected ? 'var(--bg)' : 'var(--text)';
      dayCell.style.fontSize = '13px';
      dayCell.style.fontWeight = isSelected || isToday ? '700' : '500';
      dayCell.style.cursor = 'pointer';
      dayCell.textContent = String(day);

      const handleDayClick = () => {
        this.selectedDateStr = dateStr;
        HapticsService.light();
        const store = useScheduleStore.getState();
        store.setSelectedDate(dateStr);
        if (this.onSelectDate) this.onSelectDate(dateStr);
        this.render();
      };

      dayCell.addEventListener('click', handleDayClick);
      this.dayClickHandlers.set(dayCell, handleDayClick);
      daysGrid.appendChild(dayCell);
    }

    root.appendChild(daysGrid);
    this.container.appendChild(root);
  }

  private navigateMonth(offset: number): void {
    HapticsService.light();
    this.currentMonth += offset;
    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }
    this.render();
  }

  private getMonthYearTitle(): string {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    return `${monthNames[this.currentMonth]} ${this.currentYear}`;
  }

  public destroy(): void {
    this.dayClickHandlers.forEach((handler, el) => {
      el.removeEventListener('click', handler);
    });
    this.dayClickHandlers.clear();

    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
  }
}
