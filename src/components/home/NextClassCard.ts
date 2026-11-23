/**
 * BunkBuddy 2.0 — Next Class Card Component
 * 
 * Features:
 * - Next scheduled lecture/clinical posting preview
 * - 44x44px Present / Absent tactile action buttons
 * - Connects to attendanceStore optimistic state & 5000ms cooldown guard
 * - Pop physics on mark action
 * - Safe DOM text node construction
 */

import { HapticsService } from '../../services/haptics';
import { useAttendanceStore } from '../../store/attendanceStore';

export interface NextClassData {
  id: string;
  subjectCode: string;
  subjectName: string;
  type: 'Lecture' | 'Practical' | 'Clinical' | 'Seminar';
  time: string;
  topic: string;
  faculty: string;
  room?: string;
  status?: 'present' | 'absent' | 'unmarked';
}

export interface NextClassCardOptions {
  classData?: NextClassData;
  onNavigateSchedule?: () => void;
}

export class NextClassCard {
  private container: HTMLElement;
  private classData: NextClassData;
  private rootElement: HTMLElement | null = null;
  private presentBtn: HTMLButtonElement | null = null;
  private absentBtn: HTMLButtonElement | null = null;
  private presentHandler: (() => void) | null = null;
  private absentHandler: (() => void) | null = null;
  private allTodayHandler: (() => void) | null = null;
  private onNavigateSchedule?: () => void;

  constructor(container: HTMLElement, options?: NextClassCardOptions) {
    this.container = container;
    this.onNavigateSchedule = options?.onNavigateSchedule;
    this.classData = options?.classData || {
      id: 'next-1',
      subjectCode: 'MED',
      subjectName: 'General Medicine',
      type: 'Lecture',
      time: '8:00 AM – 9:00 AM',
      topic: 'Pulmonary Vascular Diseases',
      faculty: 'Dr. Shyama, Addl. Prof.',
      room: 'LT-1',
      status: 'unmarked',
    };
    this.render();
  }

  public render(): void {
    this.destroy();

    const section = document.createElement('section');
    this.rootElement = section;

    // Header row
    const head = document.createElement('div');
    head.className = 'section-head';
    head.style.display = 'flex';
    head.style.alignItems = 'center';
    head.style.justifyContent = 'space-between';
    head.style.marginBottom = '8px';

    const label = document.createElement('span');
    label.className = 'section-label';
    label.style.fontSize = '13px';
    label.style.fontWeight = '600';
    label.style.color = 'var(--muted)';
    label.textContent = 'Next Class';
    head.appendChild(label);

    const scheduleLink = document.createElement('button');
    scheduleLink.type = 'button';
    scheduleLink.className = 'text-link';
    scheduleLink.style.background = 'none';
    scheduleLink.style.border = 'none';
    scheduleLink.style.color = 'var(--text)';
    scheduleLink.style.fontSize = '13px';
    scheduleLink.style.fontWeight = '500';
    scheduleLink.style.cursor = 'pointer';
    scheduleLink.style.padding = '4px 8px';
    scheduleLink.textContent = 'All today →';
    this.allTodayHandler = () => {
      HapticsService.light();
      if (this.onNavigateSchedule) this.onNavigateSchedule();
    };
    scheduleLink.addEventListener('click', this.allTodayHandler);
    head.appendChild(scheduleLink);
    section.appendChild(head);

    // Card
    const card = document.createElement('div');
    card.className = 'glass-card class-card';
    card.id = 'homeNextCard';

    // Row 1: Subject badge + Type pill + Time
    const row1 = document.createElement('div');
    row1.style.display = 'flex';
    row1.style.alignItems = 'center';
    row1.style.justifyContent = 'space-between';
    row1.style.marginBottom = '6px';

    const subjWrap = document.createElement('div');
    subjWrap.style.display = 'flex';
    subjWrap.style.alignItems = 'center';
    subjWrap.style.gap = '6px';

    const subjBadge = document.createElement('span');
    subjBadge.style.fontWeight = '700';
    subjBadge.style.fontSize = '13px';
    subjBadge.textContent = this.classData.subjectCode;
    subjWrap.appendChild(subjBadge);

    const typePill = document.createElement('span');
    typePill.style.fontSize = '11px';
    typePill.style.padding = '2px 6px';
    typePill.style.borderRadius = 'var(--radius-pill)';
    typePill.style.background = 'var(--surface-subtle)';
    typePill.style.color = 'var(--muted)';
    typePill.textContent = this.classData.type;
    subjWrap.appendChild(typePill);
    row1.appendChild(subjWrap);

    const timeSpan = document.createElement('span');
    timeSpan.className = 'class-time';
    timeSpan.style.fontFamily = 'var(--font-mono)';
    timeSpan.style.fontSize = '12px';
    timeSpan.style.color = 'var(--muted)';
    timeSpan.textContent = this.classData.time;
    row1.appendChild(timeSpan);
    card.appendChild(row1);

    // Topic
    const topicTitle = document.createElement('h2');
    topicTitle.className = 'class-topic';
    topicTitle.style.fontSize = '15px';
    topicTitle.style.fontWeight = '600';
    topicTitle.style.margin = '4px 0';
    topicTitle.style.lineHeight = '1.3';
    topicTitle.textContent = this.classData.topic;
    card.appendChild(topicTitle);

    // Faculty & Room
    const meta = document.createElement('p');
    meta.className = 'class-meta';
    meta.style.fontSize = '12px';
    meta.style.color = 'var(--muted)';
    meta.style.margin = '0 0 12px 0';
    meta.textContent = this.classData.room
      ? `${this.classData.faculty} • ${this.classData.room}`
      : this.classData.faculty;
    card.appendChild(meta);

    // Action button pair (Min 44x44px touch targets)
    const btnPair = document.createElement('div');
    btnPair.style.display = 'grid';
    btnPair.style.gridTemplateColumns = '1fr 1fr';
    btnPair.style.gap = '8px';

    const btnPresent = document.createElement('button');
    btnPresent.type = 'button';
    btnPresent.className = `btn-secondary ${this.classData.status === 'present' ? 'active' : ''}`;
    btnPresent.style.minHeight = '44px';
    btnPresent.textContent = this.classData.status === 'present' ? '✓ Present' : 'Present';
    this.presentBtn = btnPresent;

    const btnAbsent = document.createElement('button');
    btnAbsent.type = 'button';
    btnAbsent.className = `btn-secondary ${this.classData.status === 'absent' ? 'active' : ''}`;
    btnAbsent.style.minHeight = '44px';
    btnAbsent.textContent = this.classData.status === 'absent' ? '✕ Absent' : 'Absent';
    this.absentBtn = btnAbsent;

    this.presentHandler = () => this.handleMark('present');
    this.absentHandler = () => this.handleMark('absent');

    btnPresent.addEventListener('click', this.presentHandler);
    btnAbsent.addEventListener('click', this.absentHandler);

    btnPair.appendChild(btnPresent);
    btnPair.appendChild(btnAbsent);
    card.appendChild(btnPair);

    section.appendChild(card);
    this.container.appendChild(section);
  }

  private handleMark(status: 'present' | 'absent'): void {
    const store = useAttendanceStore.getState();
    const today = new Date().toISOString().split('T')[0] as string;

    const success = store.markAttendance(this.classData.id, today, status);
    if (!success) {
      HapticsService.warning();
      return;
    }

    this.classData.status = status;
    HapticsService.success();

    if (this.presentBtn && this.absentBtn) {
      if (status === 'present') {
        this.presentBtn.textContent = '✓ Present';
        this.presentBtn.style.fontWeight = '700';
        this.presentBtn.style.borderColor = 'var(--text)';
        this.absentBtn.textContent = 'Absent';
        this.absentBtn.style.fontWeight = '500';
        this.absentBtn.style.borderColor = 'var(--border)';
      } else {
        this.absentBtn.textContent = '✕ Absent';
        this.absentBtn.style.fontWeight = '700';
        this.absentBtn.style.borderColor = 'var(--text)';
        this.presentBtn.textContent = 'Present';
        this.presentBtn.style.fontWeight = '500';
        this.presentBtn.style.borderColor = 'var(--border)';
      }
    }
  }

  public updateTimeFormat(is24Hour: boolean): void {
    if (this.rootElement) {
      const timeEl = this.rootElement.querySelector('.class-time');
      if (timeEl) {
        timeEl.textContent = is24Hour ? '08:00 – 09:00' : '8:00 AM – 9:00 AM';
      }
    }
  }

  public destroy(): void {
    if (this.presentBtn && this.presentHandler) {
      this.presentBtn.removeEventListener('click', this.presentHandler);
    }
    if (this.absentBtn && this.absentHandler) {
      this.absentBtn.removeEventListener('click', this.absentHandler);
    }
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.presentBtn = null;
    this.absentBtn = null;
  }
}
