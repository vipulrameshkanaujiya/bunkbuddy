/**
 * BunkBuddy 2.0 — Schedule Screen View
 * 
 * 100% Faithful Duplication of Reference Schedule Screen (home-preview.html)
 * - Companion header with speech reactions & light/dark quick toggle
 * - Search bar with real-time topic/faculty filtering and clear button
 * - Calendar with Week & Month segmented toggle, month navigation (< November 2026 >)
 * - Auto-centering swipable 30-day week strip with SVG attendance rings
 * - Interactive class cards with Present/Absent buttons, colored tags, and haptic feedback
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';

export interface ScheduleClassItem {
  id: string;
  subj: string;
  type: string;
  time: string;
  topic: string;
  faculty: string;
  venue: string;
  status: 'PRESENT' | 'ABSENT' | null;
}

export class ScheduleScreenView {
  private container: HTMLElement;
  private calYear: number = 2026;
  private calMonth: number = 10; // 0-based: 10 is November
  private selectedDay: number = 12;
  private calMode: 'week' | 'month' = 'week';
  private searchQuery: string = '';
  private is24HourMode: boolean = false;

  private scheduleData: Record<number, ScheduleClassItem[]> = {
    12: [
      { id: 'c1', subj: 'General Medicine', type: 'Lecture', time: '8:00 AM – 9:00 AM', topic: 'Pulmonary Vascular Diseases', faculty: 'Dr. Shyama, Addl. Prof.', venue: 'Lecture Hall 2', status: null },
      { id: 'c2', subj: 'Anatomy', type: 'SDL', time: '9:00 AM – 10:00 AM', topic: 'Brachial Plexus & Nerve Injuries', faculty: 'Dr. R. Verma', venue: 'Dissection Hall', status: 'PRESENT' },
      { id: 'c3', subj: 'Physiology', type: 'Integration', time: '11:00 AM – 12:00 PM', topic: 'Cardiac Cycle & Heart Sounds', faculty: 'Dr. M. Nair', venue: 'LT-1', status: null },
      { id: 'c4', subj: 'Biochemistry', type: 'Tutorial', time: '2:00 PM – 3:00 PM', topic: 'Hemoglobinopathies & Sickle Cell', faculty: 'Dr. S. Kulkarni', venue: 'Seminar Room 3', status: null },
    ],
    13: [
      { id: 'c5', subj: 'Pathology', type: 'Lecture', time: '9:00 AM – 10:00 AM', topic: 'Acute & Chronic Inflammation', faculty: 'Dr. A. Sen', venue: 'Lecture Hall 1', status: null },
      { id: 'c6', subj: 'Anatomy', type: 'Practical', time: '10:30 AM – 12:30 PM', topic: 'Histology of Lymphoid Organs', faculty: 'Dr. R. Verma', venue: 'Histology Lab', status: null },
    ],
    14: [
      { id: 'c7', subj: 'Community Medicine', type: 'SDL', time: '9:00 AM – 10:00 AM', topic: 'Epidemiological Study Designs', faculty: 'Dr. P. Rao', venue: 'LT-3', status: null },
    ],
  };

  private compBubble: HTMLElement | null = null;
  private compImg: HTMLImageElement | null = null;
  private calWeekWrap: HTMLElement | null = null;
  private calStrip: HTMLElement | null = null;
  private calGrid: HTMLElement | null = null;
  private calMonthTitle: HTMLElement | null = null;
  private scheduleList: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private searchClear: HTMLButtonElement | null = null;

  private monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  private dowNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  constructor(container: HTMLElement) {
    this.container = container;
    this.init();
  }

  private async init(): Promise<void> {
    const timePref = await StorageService.getPreference<string>('time_format');
    this.is24HourMode = timePref === '24h';
    this.render();
  }

  public render(): void {
    this.container.innerHTML = `
      <!-- Schedule Header with Companion -->
      <header class="header">
        <div>
          <h1 class="greeting">Schedule</h1>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="theme-quick-btn notif-btn" id="schedNotifBtn" aria-label="Notifications" title="Notifications" style="position:relative;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            <span class="notif-badge-pill hidden" id="schedNotifBadge" style="display:none !important;"></span>
          </button>
          <button type="button" class="theme-quick-btn" id="schedQuickThemeBtn" aria-label="Toggle light or dark theme" title="Toggle theme">
            <svg class="icon-sun" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M12 2v2"></path>
              <path d="M12 20v2"></path>
              <path d="m4.93 4.93 1.41 1.41"></path>
              <path d="m17.66 17.66 1.41 1.41"></path>
              <path d="M2 12h2"></path>
              <path d="M20 12h2"></path>
              <path d="m6.34 17.66-1.41 1.41"></path>
              <path d="m19.07 4.93-1.41 1.41"></path>
            </svg>
            <svg class="icon-moon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
            </svg>
          </button>
          <div class="companion-wrap" id="schedCompanionWrap">
            <div class="companion-bubble" id="schedCompanionBubble" role="status">2 lectures + 1 practical today</div>
            <img src="./companion/idle.png" alt="Companion Avatar" class="companion-img" id="schedCompanionImg" />
          </div>
        </div>
      </header>

      <!-- 1. Top Horizontal Search (Topic or Faculty) -->
      <div class="search-bar">
        <input type="search" id="scheduleSearch" placeholder="Search by topic or faculty..." aria-label="Search classes by topic or faculty" />
        <button type="button" class="search-clear hidden" id="searchClear" aria-label="Clear search">✕</button>
      </div>

      <!-- 2. Calendar (Week & Month only, sideways arrows each side) -->
      <section class="cal-card" aria-label="Calendar">
        <div class="cal-top" style="justify-content: center;">
          <div class="seg-group glass-segmented" role="tablist" aria-label="Calendar view">
            <button type="button" class="seg-btn active" data-calmode="week" role="tab" aria-selected="true">Week</button>
            <button type="button" class="seg-btn" data-calmode="month" role="tab" aria-selected="false">Month</button>
          </div>
        </div>

        <div class="cal-nav">
          <button type="button" class="icon-btn" id="calPrev" aria-label="Previous">‹</button>
          <h2 class="cal-month" id="calMonthTitle">November 2026</h2>
          <button type="button" class="icon-btn" id="calNext" aria-label="Next">›</button>
        </div>

        <div class="cal-week-wrap" id="calWeekWrap">
          <div class="cal-strip" id="calStrip"></div>
        </div>
        <div class="cal-grid hidden" id="calGrid"></div>
      </section>

      <!-- 3. Class Cards List -->
      <section class="schedule-list" id="scheduleList"></section>
    `;

    this.bindElements();
    this.bindEvents();
    this.renderCalendar();
    this.renderClasses();
  }

  private bindElements(): void {
    this.compBubble = this.container.querySelector('#schedCompanionBubble');
    this.compImg = this.container.querySelector('#schedCompanionImg');
    this.calWeekWrap = this.container.querySelector('#calWeekWrap');
    this.calStrip = this.container.querySelector('#calStrip');
    this.calGrid = this.container.querySelector('#calGrid');
    this.calMonthTitle = this.container.querySelector('#calMonthTitle');
    this.scheduleList = this.container.querySelector('#scheduleList');
    this.searchInput = this.container.querySelector('#scheduleSearch');
    this.searchClear = this.container.querySelector('#searchClear');
  }

  private bindEvents(): void {
    // Companion click toggle
    const compWrap = this.container.querySelector('#schedCompanionWrap');
    if (compWrap) {
      compWrap.addEventListener('click', () => {
        if (this.compBubble) {
          const isShown = this.compBubble.classList.contains('show');
          this.compBubble.classList.toggle('show', !isShown);
          if (this.compImg) {
            this.compImg.classList.add('pop');
            setTimeout(() => this.compImg?.classList.remove('pop'), 200);
          }
        }
      });
    }

    // Quick theme toggle
    const themeBtn = this.container.querySelector('#schedQuickThemeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        HapticsService.light();
        const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const next = curTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
      });
    }

    // Segmented Control (Week vs Month)
    this.container.querySelectorAll('.seg-btn[data-calmode]').forEach((b) => {
      b.addEventListener('click', () => {
        HapticsService.light();
        const mode = (b as HTMLElement).dataset.calmode as 'week' | 'month';
        this.calMode = mode;
        this.renderCalendar();
      });
    });

    // Month Navigation
    const prevBtn = this.container.querySelector('#calPrev');
    const nextBtn = this.container.querySelector('#calNext');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        HapticsService.light();
        this.calMonth--;
        if (this.calMonth < 0) {
          this.calMonth = 11;
          this.calYear--;
        }
        this.renderCalendar();
        this.renderClasses();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        HapticsService.light();
        this.calMonth++;
        if (this.calMonth > 11) {
          this.calMonth = 0;
          this.calYear++;
        }
        this.renderCalendar();
        this.renderClasses();
      });
    }

    // Search bar
    if (this.searchInput && this.searchClear) {
      this.searchInput.addEventListener('input', () => {
        this.searchQuery = this.searchInput!.value;
        this.searchClear!.classList.toggle('hidden', !this.searchQuery);
        this.renderClasses();
      });
      this.searchClear.addEventListener('click', () => {
        this.searchInput!.value = '';
        this.searchQuery = '';
        this.searchClear!.classList.add('hidden');
        this.renderClasses();
      });
    }
  }

  private showCompanion(state: 'present' | 'absent' | 'idle'): void {
    if (!this.compImg || !this.compBubble) return;
    this.compImg.classList.add('pop');
    setTimeout(() => this.compImg?.classList.remove('pop'), 200);

    if (state === 'present') {
      this.compImg.src = './companion/success.png';
      this.compBubble.textContent = 'Awesome! Recorded as Present ✓';
      this.compBubble.classList.add('show');
    } else if (state === 'absent') {
      this.compImg.src = './companion/warning.png';
      this.compBubble.textContent = 'Careful with your attendance buffer!';
      this.compBubble.classList.add('show');
    } else {
      this.compImg.src = './companion/idle.png';
      this.compBubble.textContent = '2 lectures + 1 practical today';
    }
  }

  private getDaysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate();
  }

  private getFirstDayDow(year: number, month: number): number {
    return new Date(year, month, 1).getDay();
  }

  private pad2(n: number): string {
    return String(n).padStart(2, '0');
  }

  private centerCurrentDateInCalendar(): void {
    if (!this.calWeekWrap || !this.calStrip) return;
    const targetPill = (this.calStrip.querySelector('.cal-day-pill.today') ||
      this.calStrip.querySelector('.cal-day-pill.selected')) as HTMLElement;
    if (!targetPill) return;
    const wrapWidth = this.calWeekWrap.clientWidth || this.calWeekWrap.offsetWidth;
    if (wrapWidth === 0) {
      requestAnimationFrame(() => this.centerCurrentDateInCalendar());
      return;
    }
    const scrollPos = targetPill.offsetLeft - wrapWidth / 2 + targetPill.offsetWidth / 2;
    this.calWeekWrap.scrollTo({ left: Math.max(0, scrollPos), behavior: 'smooth' });
  }

  private renderCalendar(): void {
    if (this.calMonthTitle) {
      this.calMonthTitle.textContent = `${this.monthNames[this.calMonth]} ${this.calYear}`;
    }

    this.container.querySelectorAll('.seg-btn[data-calmode]').forEach((b) => {
      const active = (b as HTMLElement).dataset.calmode === this.calMode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    const totalDays = this.getDaysInMonth(this.calYear, this.calMonth);
    if (this.selectedDay > totalDays) this.selectedDay = totalDays;

    if (this.calMode === 'month') {
      if (this.calWeekWrap) this.calWeekWrap.classList.add('hidden');
      if (this.calGrid) {
        this.calGrid.classList.remove('hidden');
        let html = this.dowNames.map((d) => `<div class="cal-grid-head">${d}</div>`).join('');
        const startDow = this.getFirstDayDow(this.calYear, this.calMonth);
        for (let i = 0; i < startDow; i++) {
          html += `<div></div>`;
        }
        for (let d = 1; d <= totalDays; d++) {
          const isSel = d === this.selectedDay && this.calMonth === 10 && this.calYear === 2026;
          const isToday = d === 12 && this.calMonth === 10 && this.calYear === 2026;
          const hasAtt = d <= 12 && this.calMonth === 10 && this.calYear === 2026;
          const dotClass = d === 3 || d === 7 ? 'absent' : hasAtt ? 'present' : '';
          html += `<button type="button" class="cal-date-btn ${isSel ? 'selected' : ''} ${isToday ? 'today' : ''}" data-day="${d}"><span class="cal-date-num">${d}</span>${dotClass ? `<span class="cal-dot ${dotClass}"></span>` : ''}</button>`;
        }
        this.calGrid.innerHTML = html;
      }
    } else {
      if (this.calGrid) this.calGrid.classList.add('hidden');
      if (this.calWeekWrap && this.calStrip) {
        this.calWeekWrap.classList.remove('hidden');
        let html = '';
        for (let d = 1; d <= totalDays; d++) {
          const dayDate = new Date(this.calYear, this.calMonth, d);
          const dow = dayDate.getDay();
          const isSel = d === this.selectedDay;
          const isToday = d === 12 && this.calMonth === 10 && this.calYear === 2026;

          const circ = 84.82;
          let ratio = 0;
          if (d < 12) ratio = 1.0;
          else if (isToday) ratio = 0.75;
          else ratio = 0;
          const dashOffset = (circ * (1 - ratio)).toFixed(1);
          const strokeColor = 'var(--text)';

          html += `
            <button type="button" class="cal-day-pill ${isSel ? 'selected' : ''} ${isToday ? 'today' : ''}" data-day="${d}">
              <span class="cal-dow">${this.dowNames[dow]}</span>
              <div class="cal-circle-wrap" style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
                <svg width="34" height="34" viewBox="0 0 34 34" style="position:absolute;inset:0;transform:rotate(-90deg);pointer-events:none;">
                  <circle cx="17" cy="17" r="13.5" fill="none" stroke="var(--border)" stroke-width="2.2" opacity="0.4" />
                  ${ratio > 0 ? `<circle cx="17" cy="17" r="13.5" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}" stroke-linecap="round" />` : ''}
                </svg>
                <span class="cal-num" style="position:relative;z-index:1;font-size:13px;font-weight:700;">${this.pad2(d)}</span>
              </div>
            </button>`;
        }
        this.calStrip.innerHTML = html;
        setTimeout(() => this.centerCurrentDateInCalendar(), 30);
      }
    }

    this.container.querySelectorAll('[data-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        HapticsService.light();
        this.selectedDay = Number((btn as HTMLElement).dataset.day);
        this.renderCalendar();
        this.renderClasses();
      });
    });
  }

  private formatTime(tStr: string): string {
    if (!this.is24HourMode) return tStr;
    return tStr.replace(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi, (_m, h, min, ap) => {
      let hrs = parseInt(h, 10);
      if (ap.toUpperCase() === 'PM' && hrs < 12) hrs += 12;
      if (ap.toUpperCase() === 'AM' && hrs === 12) hrs = 0;
      return `${String(hrs).padStart(2, '0')}:${min}`;
    });
  }

  private renderClasses(): void {
    if (!this.scheduleList) return;
    const q = this.searchQuery.trim().toLowerCase();
    let items: ScheduleClassItem[] = [];

    if (q) {
      Object.values(this.scheduleData).flat().forEach((c) => {
        if (
          c.topic.toLowerCase().includes(q) ||
          c.faculty.toLowerCase().includes(q) ||
          c.subj.toLowerCase().includes(q)
        ) {
          items.push(c);
        }
      });
    } else {
      items = (this.calMonth === 10 && this.calYear === 2026) ? (this.scheduleData[this.selectedDay] || []) : [];
    }

    if (items.length === 0) {
      const curDate = new Date(this.calYear, this.calMonth, this.selectedDay);
      const isSunday = curDate.getDay() === 0 && !q;
      this.scheduleList.innerHTML = `
        <div class="class-card">
          <p style="font-weight:500;color:var(--muted);">${isSunday ? 'Holiday: Sunday. No classes.' : q ? 'No matching classes found.' : 'No classes scheduled for this date.'}</p>
        </div>`;
      return;
    }

    this.scheduleList.innerHTML = items.map((c) => `
      <article class="class-card" data-cid="${c.id}">
        <div class="class-row-1">
          <div class="class-subj-wrap">
            <span class="class-subj">${c.subj}</span>
            <span class="type-pill">${c.type}</span>
          </div>
          <span class="class-time">${this.formatTime(c.time)}</span>
        </div>
        <h3 class="class-topic">${c.topic}</h3>
        <p class="class-meta">
          <span>${c.faculty} • ${c.venue}</span>
        </p>
        <div class="btn-pair">
          <button type="button" class="att-btn present" data-act="PRESENT" aria-pressed="${c.status === 'PRESENT'}">Present</button>
          <button type="button" class="att-btn absent" data-act="ABSENT" aria-pressed="${c.status === 'ABSENT'}">Absent</button>
        </div>
      </article>
    `).join('');

    this.scheduleList.querySelectorAll('.class-card[data-cid]').forEach((card) => {
      const cid = (card as HTMLElement).dataset.cid;
      const item = Object.values(this.scheduleData).flat().find((x) => x.id === cid);
      if (!item) return;

      card.querySelectorAll('.att-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          HapticsService.light();
          const act = (btn as HTMLElement).dataset.act as 'PRESENT' | 'ABSENT';
          const next = item.status === act ? null : act;
          item.status = next;
          this.renderClasses();
          if (next === 'PRESENT') this.showCompanion('present');
          else if (next === 'ABSENT') this.showCompanion('absent');
          else this.showCompanion('idle');
        });
      });
    });
  }

  public updateTimeFormat(is24Hour: boolean): void {
    this.is24HourMode = is24Hour;
    this.renderClasses();
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
