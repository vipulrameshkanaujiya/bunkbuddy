/**
 * BunkBuddy 2.0 — Main Mobile Application Orchestrator
 * 
 * Features:
 * - Bootstraps Apple HIG Monochrome styling and Liquid Glass physics
 * - Orchestrates 5 dynamic tabs (Home, Schedule, Attendance, Simulator, Profile) + Admin Console
 * - Mounts modular components with strict lifecycle management
 * - Reactive Zustand store bindings (authStore, attendanceStore, scheduleStore)
 * - Safe DOM manipulation (zero unsanitized dynamic innerHTML)
 */

import './styles/variables.css';
import './styles/liquid-glass.css';
import './styles/home.css';

import { LiquidGlassNavbar, TabKey } from './components/navigation/LiquidGlassNavbar';
import { CompanionAvatar } from './components/home/CompanionAvatar';
import { StreakMatrix } from './components/home/StreakMatrix';
import { AutoPresentToggle } from './components/home/AutoPresentToggle';
import { NextClassCard } from './components/home/NextClassCard';
import { PrimarySubjectsAccordion } from './components/home/PrimarySubjectsAccordion';

import { SwipableWeekStrip } from './components/schedule/SwipableWeekStrip';
import { MonthCalendar } from './components/schedule/MonthCalendar';
import { ClassFilter, ClassTypeFilter } from './components/schedule/ClassFilter';

import { ActivityRings } from './components/attendance/ActivityRings';
import { VerifyBanner } from './components/attendance/VerifyBanner';
import { PastAccordion } from './components/attendance/PastAccordion';

import { QuickBunkStepper } from './components/simulator/QuickBunkStepper';
import { VacationPlanner, VacationRange } from './components/simulator/VacationPlanner';
import { VerdictCard } from './components/simulator/VerdictCard';

import { PreferencesCard } from './components/profile/PreferencesCard';
import { ThemePicker } from './components/profile/ThemePicker';
import { DataErasureModal } from './components/profile/DataErasureModal';

import { ImporterModal } from './components/admin/ImporterModal';
import { ScheduleCloner } from './components/admin/ScheduleCloner';
import { BatchExchanger } from './components/admin/BatchExchanger';

import { authStore } from './store/authStore';
import { attendanceStore } from './store/attendanceStore';
import { scheduleStore } from './store/scheduleStore';
import { StorageService } from './services/storage';
import { HapticsService } from './services/haptics';
import { ATTENDANCE_TARGET, NMC_THEORY_STATUTORY } from '../lib/attendance/config';

export class AppOrchestrator {
  private appRoot: HTMLElement;
  private currentTab: TabKey | 'admin' = 'home';
  private navbar: LiquidGlassNavbar | null = null;

  // Component instances for lifecycle management
  private homeCompanion: CompanionAvatar | null = null;
  private homeStreak: StreakMatrix | null = null;
  private homeAutoPresent: AutoPresentToggle | null = null;
  private homeNextClass: NextClassCard | null = null;
  private homePrimarySubjects: PrimarySubjectsAccordion | null = null;

  private scheduleWeekStrip: SwipableWeekStrip | null = null;
  private scheduleCalendar: MonthCalendar | null = null;
  private scheduleFilter: ClassFilter | null = null;

  private attActivityRings: ActivityRings | null = null;
  private attVerifyBanner: VerifyBanner | null = null;
  private attPastAccordion: PastAccordion | null = null;

  private simStepper: QuickBunkStepper | null = null;
  private simPlanner: VacationPlanner | null = null;
  private simVerdict: VerdictCard | null = null;

  private profPreferences: PreferencesCard | null = null;
  private profTheme: ThemePicker | null = null;
  private erasureModal: DataErasureModal | null = null;

  private adminImporter: ImporterModal | null = null;
  private adminCloner: ScheduleCloner | null = null;
  private adminExchanger: BatchExchanger | null = null;

  // Screen containers
  private screenContainers: Map<string, HTMLElement> = new Map();

  constructor(appRoot: HTMLElement) {
    this.appRoot = appRoot;
  }

  public async init(): Promise<void> {
    // 1. Initialize persistent theme
    const savedTheme = await StorageService.getPreference<'system' | 'light' | 'dark'>('theme');
    if (savedTheme) {
      if (savedTheme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      } else {
        document.documentElement.setAttribute('data-theme', savedTheme);
      }
    }

    // 2. Build DOM shell
    this.buildShell();

    // 3. Mount navbar
    const navContainer = document.getElementById('navDock');
    if (navContainer) {
      this.navbar = new LiquidGlassNavbar(navContainer, (tab) => {
        this.switchTab(tab);
      });
      const pendingCount = attendanceStore.getState().pendingVerifications.filter((v) => v.status === 'pending').length;
      this.navbar.render(pendingCount);
    }

    // 4. Subscribe to state updates
    attendanceStore.subscribe((state) => {
      const pending = state.pendingVerifications.filter((v) => v.status === 'pending').length;
      if (this.navbar) {
        this.navbar.updateBadge('attendance', pending);
      }
    });

    // 5. Initial screen render
    this.switchTab('home');
  }

  private buildShell(): void {
    this.appRoot.innerHTML = '';

    const phone = document.createElement('div');
    phone.className = 'phone';
    phone.style.position = 'relative';
    phone.style.paddingBottom = '88px'; // Bottom floating dock spacing

    // Screen containers
    const tabs: (TabKey | 'admin')[] = ['home', 'schedule', 'attendance', 'simulator', 'profile', 'admin'];
    for (const tab of tabs) {
      const screen = document.createElement('main');
      screen.className = `screen ${tab === 'home' ? '' : 'hidden'}`;
      screen.id = `${tab}Screen`;
      screen.style.padding = '16px 14px';
      screen.style.display = tab === 'home' ? 'flex' : 'none';
      screen.style.flexDirection = 'column';
      screen.style.gap = '14px';

      this.screenContainers.set(tab, screen);
      phone.appendChild(screen);
    }

    // Bottom Navigation Dock Container
    const navDock = document.createElement('div');
    navDock.id = 'navDock';
    phone.appendChild(navDock);

    this.appRoot.appendChild(phone);
  }

  public getCurrentTab(): TabKey | 'admin' {
    return this.currentTab;
  }

  public switchTab(tab: TabKey | 'admin'): void {
    this.currentTab = tab;
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Clean up active components to prevent memory leaks (Security Checkpoint 2)
    this.destroyActiveComponents();

    // Show/hide screen containers
    this.screenContainers.forEach((screenEl, key) => {
      const isActive = key === tab;
      screenEl.classList.toggle('hidden', !isActive);
      screenEl.style.display = isActive ? 'flex' : 'none';
    });

    // Render screen contents
    switch (tab) {
      case 'home':
        this.mountHomeScreen();
        break;
      case 'schedule':
        this.mountScheduleScreen();
        break;
      case 'attendance':
        this.mountAttendanceScreen();
        break;
      case 'simulator':
        this.mountSimulatorScreen();
        break;
      case 'profile':
        this.mountProfileScreen();
        break;
      case 'admin':
        this.mountAdminScreen();
        break;
    }
  }

  private destroyActiveComponents(): void {
    if (this.homeCompanion) { this.homeCompanion.destroy(); this.homeCompanion = null; }
    if (this.homeStreak) { this.homeStreak.destroy(); this.homeStreak = null; }
    if (this.homeAutoPresent) { this.homeAutoPresent.destroy(); this.homeAutoPresent = null; }
    if (this.homeNextClass) { this.homeNextClass.destroy(); this.homeNextClass = null; }
    if (this.homePrimarySubjects) { this.homePrimarySubjects.destroy(); this.homePrimarySubjects = null; }

    if (this.scheduleWeekStrip) { this.scheduleWeekStrip.destroy(); this.scheduleWeekStrip = null; }
    if (this.scheduleCalendar) { this.scheduleCalendar.destroy(); this.scheduleCalendar = null; }
    if (this.scheduleFilter) { this.scheduleFilter.destroy(); this.scheduleFilter = null; }

    if (this.attActivityRings) { this.attActivityRings.destroy(); this.attActivityRings = null; }
    if (this.attVerifyBanner) { this.attVerifyBanner.destroy(); this.attVerifyBanner = null; }
    if (this.attPastAccordion) { this.attPastAccordion.destroy(); this.attPastAccordion = null; }

    if (this.simStepper) { this.simStepper.destroy(); this.simStepper = null; }
    if (this.simPlanner) { this.simPlanner.destroy(); this.simPlanner = null; }
    if (this.simVerdict) { this.simVerdict.destroy(); this.simVerdict = null; }

    if (this.profPreferences) { this.profPreferences.destroy(); this.profPreferences = null; }
    if (this.profTheme) { this.profTheme.destroy(); this.profTheme = null; }
    if (this.erasureModal) { this.erasureModal.destroy(); this.erasureModal = null; }

    if (this.adminImporter) { this.adminImporter.destroy(); this.adminImporter = null; }
    if (this.adminCloner) { this.adminCloner.destroy(); this.adminCloner = null; }
    if (this.adminExchanger) { this.adminExchanger.destroy(); this.adminExchanger = null; }
  }

  // ==========================================
  // SCREEN MOUNTERS
  // ==========================================

  private mountHomeScreen(): void {
    const screen = this.screenContainers.get('home');
    if (!screen) return;
    screen.innerHTML = '';

    // Header with greeting, quick action controls & companion avatar
    const header = document.createElement('header');
    header.className = 'header';

    const greetWrap = document.createElement('div');
    greetWrap.className = 'greeting-wrap';
    const greetTitle = document.createElement('h1');
    greetTitle.className = 'greeting';
    const authState = authStore.getState();
    const userName = authState.user?.name.split(' ')[0] || 'Vipul';
    greetTitle.textContent = `Good evening, ${userName}`;
    greetWrap.appendChild(greetTitle);

    const greetSub = document.createElement('p');
    greetSub.className = 'batch-meta';
    greetSub.textContent = 'AIIMS Patna MBBS • 2nd Prof';
    greetWrap.appendChild(greetSub);
    header.appendChild(greetWrap);

    // Header Right Actions (Notifications, Theme Toggle, Companion Avatar)
    const headerActions = document.createElement('div');
    headerActions.className = 'header-actions';

    // 1. Notification Button with Badge
    const notifBtn = document.createElement('button');
    notifBtn.type = 'button';
    notifBtn.className = 'theme-quick-btn notif-btn';
    notifBtn.setAttribute('aria-label', 'Notifications');
    notifBtn.title = 'Notifications';
    notifBtn.style.position = 'relative';
    notifBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
      </svg>
    `;
    const pendingVerifs = attendanceStore.getState().pendingVerifications.filter((v) => v.status === 'pending').length;
    const notifBadge = document.createElement('span');
    notifBadge.className = 'notif-badge-pill';
    notifBadge.textContent = String(pendingVerifs || 4);
    notifBtn.appendChild(notifBadge);
    notifBtn.addEventListener('click', () => {
      HapticsService.light();
      this.switchTab('attendance');
    });
    headerActions.appendChild(notifBtn);

    // 2. Quick Theme Toggle Button
    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'theme-quick-btn';
    themeBtn.setAttribute('aria-label', 'Toggle light or dark theme');
    themeBtn.title = 'Toggle theme';
    themeBtn.innerHTML = `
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
    `;
    themeBtn.addEventListener('click', () => {
      HapticsService.light();
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      StorageService.setPreference('app_theme', next);
    });
    headerActions.appendChild(themeBtn);

    // 3. Companion Avatar
    const compWrap = document.createElement('div');
    this.homeCompanion = new CompanionAvatar(compWrap, {
      name: 'BunkBuddy Owl',
      initialMood: 'success',
      initialMessage: 'Good job, Vipul!',
    });
    headerActions.appendChild(compWrap);
    header.appendChild(headerActions);
    screen.appendChild(header);

    // 4. Streak Matrix Widget
    const streakContainer = document.createElement('div');
    this.homeStreak = new StreakMatrix(streakContainer, {
      streakCount: 19,
    });
    screen.appendChild(streakContainer);

    // 5. Auto-Present Toggle Row
    const autoPresentContainer = document.createElement('div');
    this.homeAutoPresent = new AutoPresentToggle(autoPresentContainer);
    screen.appendChild(autoPresentContainer);

    // 6. Next Class Card
    const nextClassContainer = document.createElement('div');
    this.homeNextClass = new NextClassCard(nextClassContainer, {
      onNavigateSchedule: () => this.switchTab('schedule'),
    });
    screen.appendChild(nextClassContainer);

    // 7. Primary Subjects Accordion
    const subjectsContainer = document.createElement('div');
    this.homePrimarySubjects = new PrimarySubjectsAccordion(subjectsContainer);
    screen.appendChild(subjectsContainer);

    // 8. Supported by Donor Footer
    const footer = document.createElement('footer');
    footer.className = 'footer-support';
    const supSpan = document.createElement('span');
    supSpan.textContent = 'Supported by';
    footer.appendChild(supSpan);

    const donorSlot = document.createElement('a');
    donorSlot.className = 'donor-slot';
    donorSlot.href = '#help';
    const donorName = document.createElement('span');
    donorName.className = 'donor-name';
    donorName.id = 'donorName';
    donorName.textContent = 'Ananya';
    donorSlot.appendChild(donorName);
    footer.appendChild(donorSlot);
    screen.appendChild(footer);
  }

  private mountScheduleScreen(): void {
    const screen = this.screenContainers.get('schedule');
    if (!screen) return;
    screen.innerHTML = '';

    const header = document.createElement('div');
    const title = document.createElement('h1');
    title.style.fontSize = '22px';
    title.style.fontWeight = '700';
    title.style.margin = '0 0 4px 0';
    title.textContent = 'Class Schedule';
    header.appendChild(title);
    screen.appendChild(header);

    // Filter Bar
    const filterContainer = document.createElement('div');
    this.scheduleFilter = new ClassFilter(filterContainer, {
      onSearchChange: (q) => this.filterClasses(q, this.scheduleFilter?.getType() || 'all'),
      onTypeChange: (t) => this.filterClasses(this.scheduleFilter?.getQuery() || '', t),
    });
    screen.appendChild(filterContainer);

    // Swipable 5-day week strip
    const weekStripContainer = document.createElement('div');
    this.scheduleWeekStrip = new SwipableWeekStrip(weekStripContainer, {
      onSelectDate: (d) => {
        scheduleStore.getState().setSelectedDate(d);
        this.renderScheduleList();
      },
    });
    screen.appendChild(weekStripContainer);

    // Schedule list container
    const listWrap = document.createElement('div');
    listWrap.id = 'scheduleClassesList';
    listWrap.style.display = 'flex';
    listWrap.style.flexDirection = 'column';
    listWrap.style.gap = '10px';
    screen.appendChild(listWrap);

    this.renderScheduleList();

    // Collapsible month calendar
    const calWrap = document.createElement('div');
    calWrap.style.marginTop = '10px';
    this.scheduleCalendar = new MonthCalendar(calWrap, {
      onSelectDate: (d) => {
        scheduleStore.getState().setSelectedDate(d);
        this.renderScheduleList();
      },
    });
    screen.appendChild(calWrap);
  }

  private filterClasses(query: string, type: ClassTypeFilter): void {
    this.renderScheduleList(query, type);
  }

  private renderScheduleList(query: string = '', type: ClassTypeFilter = 'all'): void {
    const listWrap = document.getElementById('scheduleClassesList');
    if (!listWrap) return;
    listWrap.innerHTML = '';

    const store = scheduleStore.getState();
    let classes = store.classes;

    if (type !== 'all') {
      classes = classes.filter((c) => c.classType === type);
    }
    if (query) {
      const lower = query.toLowerCase();
      classes = classes.filter(
        (c) =>
          c.topic.toLowerCase().includes(lower) ||
          c.faculty.toLowerCase().includes(lower) ||
          c.subjectCode.toLowerCase().includes(lower)
      );
    }

    if (classes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'glass-card';
      empty.style.textAlign = 'center';
      empty.style.padding = '20px';
      empty.style.color = 'var(--muted)';
      empty.textContent = 'No matching classes scheduled.';
      listWrap.appendChild(empty);
      return;
    }

    for (const c of classes) {
      const card = document.createElement('div');
      card.className = 'glass-card';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.gap = '6px';

      const row1 = document.createElement('div');
      row1.style.display = 'flex';
      row1.style.justifyContent = 'space-between';
      row1.style.alignItems = 'center';

      const badgeWrap = document.createElement('div');
      badgeWrap.style.display = 'flex';
      badgeWrap.style.alignItems = 'center';
      badgeWrap.style.gap = '6px';

      const code = document.createElement('strong');
      code.textContent = c.subjectCode;
      badgeWrap.appendChild(code);

      const typePill = document.createElement('span');
      typePill.className = 'notif-badge-pill';
      typePill.style.position = 'static';
      typePill.style.fontSize = '10px';
      typePill.textContent = c.classType;
      badgeWrap.appendChild(typePill);
      row1.appendChild(badgeWrap);

      const time = document.createElement('span');
      time.style.fontFamily = 'var(--font-mono)';
      time.style.fontSize = '12px';
      time.style.color = 'var(--muted)';
      time.textContent = `${c.startTime} – ${c.endTime}`;
      row1.appendChild(time);
      card.appendChild(row1);

      const topic = document.createElement('div');
      topic.style.fontWeight = '600';
      topic.style.fontSize = '14px';
      topic.textContent = c.topic;
      card.appendChild(topic);

      const meta = document.createElement('div');
      meta.style.fontSize = '12px';
      meta.style.color = 'var(--muted)';
      meta.textContent = `${c.faculty} • ${c.room}`;
      card.appendChild(meta);

      listWrap.appendChild(card);
    }
  }

  private mountAttendanceScreen(): void {
    const screen = this.screenContainers.get('attendance');
    if (!screen) return;
    screen.innerHTML = '';

    const header = document.createElement('div');
    const title = document.createElement('h1');
    title.style.fontSize = '22px';
    title.style.fontWeight = '700';
    title.style.margin = '0 0 4px 0';
    title.textContent = 'Attendance & Eligibility';
    header.appendChild(title);
    screen.appendChild(header);

    // Verify Banner (if pending)
    const bannerContainer = document.createElement('div');
    this.attVerifyBanner = new VerifyBanner(bannerContainer, {
      onResolved: () => {
        this.mountAttendanceScreen();
      },
    });
    screen.appendChild(bannerContainer);

    // NMC Concentric Activity Rings
    const ringsContainer = document.createElement('div');
    this.attActivityRings = new ActivityRings(ringsContainer);
    screen.appendChild(ringsContainer);

    // Past Monthly Records Accordion
    const pastContainer = document.createElement('div');
    this.attPastAccordion = new PastAccordion(pastContainer);
    screen.appendChild(pastContainer);
  }

  private mountSimulatorScreen(): void {
    const screen = this.screenContainers.get('simulator');
    if (!screen) return;
    screen.innerHTML = '';

    const header = document.createElement('div');
    const title = document.createElement('h1');
    title.style.fontSize = '22px';
    title.style.fontWeight = '700';
    title.style.margin = '0 0 4px 0';
    title.textContent = 'Bunk Simulator';
    header.appendChild(title);
    screen.appendChild(header);

    // Quick Bunk Stepper
    const stepperContainer = document.createElement('div');
    this.simStepper = new QuickBunkStepper(stepperContainer, {
      onCountChange: (count) => this.recalculateVerdict(count),
    });
    screen.appendChild(stepperContainer);

    // Verdict Card
    const verdictContainer = document.createElement('div');
    this.simVerdict = new VerdictCard(verdictContainer);
    screen.appendChild(verdictContainer);

    // Vacation Planner
    const plannerContainer = document.createElement('div');
    this.simPlanner = new VacationPlanner(plannerContainer, {
      onRangeChange: (range) => this.handleVacationRange(range),
    });
    screen.appendChild(plannerContainer);
  }

  private recalculateVerdict(skippedClasses: number): void {
    if (!this.simVerdict) return;
    const baseTheory = 48;
    const totalTheory = 60;
    const newTotal = totalTheory + skippedClasses;
    const projectedPct = (baseTheory / newTotal) * 100;

    let status: 'SAFE' | 'TIGHT' | 'UNSAFE' = 'SAFE';
    let headline = 'Attendance remains well above statutory NMC requirements.';
    let blocker = 'All subjects satisfy NMC criteria.';

    if (projectedPct < NMC_THEORY_STATUTORY * 100) {
      status = 'UNSAFE';
      headline = 'Warning: Attendance would drop below statutory eligibility threshold.';
      blocker = 'General Medicine Theory would breach 75% NMC requirement.';
    } else if (projectedPct < ATTENDANCE_TARGET * 100) {
      status = 'TIGHT';
      headline = 'Caution: Tight margin near the target safe buffer.';
      blocker = 'Safety cushion exhausted. Any sudden illness may cause exam debarment.';
    }

    this.simVerdict.updateVerdict({
      status,
      headline,
      blockerMessage: blocker,
      projectedOverallPercentage: projectedPct,
    });
  }

  private handleVacationRange(_range: VacationRange): void {
    this.recalculateVerdict(8);
  }

  private mountProfileScreen(): void {
    const screen = this.screenContainers.get('profile');
    if (!screen) return;
    screen.innerHTML = '';

    const header = document.createElement('div');
    const title = document.createElement('h1');
    title.style.fontSize = '22px';
    title.style.fontWeight = '700';
    title.style.margin = '0 0 4px 0';
    title.textContent = 'Settings & Profile';
    header.appendChild(title);
    screen.appendChild(header);

    // Preferences Card
    const prefContainer = document.createElement('div');
    this.profPreferences = new PreferencesCard(prefContainer, {
      onTimeFormatChange: (is24h) => {
        if (this.homeNextClass) this.homeNextClass.updateTimeFormat(is24h);
      },
    });
    screen.appendChild(prefContainer);

    // Theme Picker
    const themeContainer = document.createElement('div');
    this.profTheme = new ThemePicker(themeContainer);
    screen.appendChild(themeContainer);

    // DPDP Right to Erasure Action Button
    const erasureCard = document.createElement('section');
    erasureCard.className = 'glass-card';
    erasureCard.style.display = 'flex';
    erasureCard.style.flexDirection = 'column';
    erasureCard.style.gap = '8px';

    const eTitle = document.createElement('h3');
    eTitle.style.fontSize = '15px';
    eTitle.style.fontWeight = '700';
    eTitle.style.margin = '0';
    eTitle.textContent = 'Data Privacy (DPDP Act 2023)';
    erasureCard.appendChild(eTitle);

    const eDesc = document.createElement('p');
    eDesc.style.fontSize = '12px';
    eDesc.style.color = 'var(--muted)';
    eDesc.style.margin = '0';
    eDesc.textContent = 'Manage account deletion and invoke your statutory Right to Erasure.';
    erasureCard.appendChild(eDesc);

    const eraseBtn = document.createElement('button');
    eraseBtn.type = 'button';
    eraseBtn.className = 'btn-secondary';
    eraseBtn.style.minHeight = '44px';
    eraseBtn.style.borderColor = 'var(--border-strong)';
    eraseBtn.textContent = 'Request Account & Data Erasure';
    eraseBtn.addEventListener('click', () => {
      HapticsService.light();
      if (!this.erasureModal) {
        this.erasureModal = new DataErasureModal({
          onErasureCompleted: () => {
            alert('Your local data has been erased and cloud deletion queued.');
            window.location.reload();
          },
        });
      }
      this.erasureModal.open();
    });
    erasureCard.appendChild(eraseBtn);

    // Admin Console Switcher Link
    const adminLinkBtn = document.createElement('button');
    adminLinkBtn.type = 'button';
    adminLinkBtn.className = 'btn-secondary';
    adminLinkBtn.style.minHeight = '44px';
    adminLinkBtn.style.marginTop = '4px';
    adminLinkBtn.textContent = 'Staff Admin Console →';
    adminLinkBtn.addEventListener('click', () => {
      this.switchTab('admin');
    });
    erasureCard.appendChild(adminLinkBtn);

    screen.appendChild(erasureCard);
  }

  private mountAdminScreen(): void {
    const screen = this.screenContainers.get('admin');
    if (!screen) return;
    screen.innerHTML = '';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';

    const title = document.createElement('h1');
    title.style.fontSize = '22px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Staff Admin Console';
    header.appendChild(title);

    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'btn-secondary';
    exitBtn.style.minHeight = '36px';
    exitBtn.style.padding = '4px 12px';
    exitBtn.style.fontSize = '12px';
    exitBtn.textContent = 'Exit Admin';
    exitBtn.addEventListener('click', () => this.switchTab('home'));
    header.appendChild(exitBtn);
    screen.appendChild(header);

    // Action cards
    const actionsCard = document.createElement('section');
    actionsCard.className = 'glass-card';
    actionsCard.style.display = 'flex';
    actionsCard.style.flexDirection = 'column';
    actionsCard.style.gap = '10px';

    const aTitle = document.createElement('h3');
    aTitle.style.fontSize = '15px';
    aTitle.style.fontWeight = '700';
    aTitle.style.margin = '0';
    aTitle.textContent = 'Administrative Tooling';
    actionsCard.appendChild(aTitle);

    // 1. Multimodal OCR Importer Trigger
    const btnImporter = document.createElement('button');
    btnImporter.type = 'button';
    btnImporter.className = 'btn-primary';
    btnImporter.style.minHeight = '44px';
    btnImporter.textContent = '📸 Launch Multimodal OCR Importer';
    btnImporter.addEventListener('click', () => {
      HapticsService.light();
      if (!this.adminImporter) {
        this.adminImporter = new ImporterModal();
      }
      this.adminImporter.open();
    });
    actionsCard.appendChild(btnImporter);

    // 2. Schedule Cloner Trigger
    const btnCloner = document.createElement('button');
    btnCloner.type = 'button';
    btnCloner.className = 'btn-secondary';
    btnCloner.style.minHeight = '44px';
    btnCloner.textContent = '📅 Weekly Schedule Cloner';
    btnCloner.addEventListener('click', () => {
      HapticsService.light();
      if (!this.adminCloner) {
        this.adminCloner = new ScheduleCloner();
      }
      this.adminCloner.open();
    });
    actionsCard.appendChild(btnCloner);

    // 3. Batch Exchanger Trigger
    const btnExchanger = document.createElement('button');
    btnExchanger.type = 'button';
    btnExchanger.className = 'btn-secondary';
    btnExchanger.style.minHeight = '44px';
    btnExchanger.textContent = '🔄 Year-Back Batch Exchanger';
    btnExchanger.addEventListener('click', () => {
      HapticsService.light();
      if (!this.adminExchanger) {
        this.adminExchanger = new BatchExchanger();
      }
      this.adminExchanger.open();
    });
    actionsCard.appendChild(btnExchanger);

    screen.appendChild(actionsCard);
  }
}

// Bootstrap on DOM load
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('app');
  if (root) {
    const orchestrator = new AppOrchestrator(root);
    orchestrator.init();
  }
});
