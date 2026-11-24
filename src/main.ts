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
import './styles/screens.css';

import { LiquidGlassNavbar, TabKey } from './components/navigation/LiquidGlassNavbar';
import { CompanionAvatar } from './components/home/CompanionAvatar';
import { StreakMatrix } from './components/home/StreakMatrix';
import { AutoPresentToggle } from './components/home/AutoPresentToggle';
import { NextClassCard } from './components/home/NextClassCard';
import { PrimarySubjectsAccordion } from './components/home/PrimarySubjectsAccordion';

import { ScheduleScreenView } from './components/schedule/ScheduleScreenView';
import { AttendanceScreenView } from './components/attendance/AttendanceScreenView';
import { SimulatorScreenView } from './components/simulator/SimulatorScreenView';
import { ProfileScreenView } from './components/profile/ProfileScreenView';
import { CommonModalsView } from './components/modals/CommonModalsView';

import { SwipableWeekStrip } from './components/schedule/SwipableWeekStrip';
import { MonthCalendar } from './components/schedule/MonthCalendar';
import { ClassFilter } from './components/schedule/ClassFilter';

import { ActivityRings } from './components/attendance/ActivityRings';
import { VerifyBanner } from './components/attendance/VerifyBanner';
import { PastAccordion } from './components/attendance/PastAccordion';

import { QuickBunkStepper } from './components/simulator/QuickBunkStepper';
import { VacationPlanner } from './components/simulator/VacationPlanner';
import { VerdictCard } from './components/simulator/VerdictCard';

import { PreferencesCard } from './components/profile/PreferencesCard';
import { ThemePicker } from './components/profile/ThemePicker';
import { DataErasureModal } from './components/profile/DataErasureModal';

import { ImporterModal } from './components/admin/ImporterModal';
import { ScheduleCloner } from './components/admin/ScheduleCloner';
import { BatchExchanger } from './components/admin/BatchExchanger';

import { authStore } from './store/authStore';
import { attendanceStore } from './store/attendanceStore';
import { StorageService } from './services/storage';
import { HapticsService } from './services/haptics';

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

  // Dedicated 100% Faithful Screen Views & Modals
  private scheduleView: ScheduleScreenView | null = null;
  private attendanceView: AttendanceScreenView | null = null;
  private simulatorView: SimulatorScreenView | null = null;
  private profileView: ProfileScreenView | null = null;
  private commonModals: CommonModalsView | null = null;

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

    // Common Modals & Global Toast System
    this.commonModals = new CommonModalsView(phone);

    this.appRoot.appendChild(phone);
  }

  public getCurrentTab(): TabKey | 'admin' {
    return this.currentTab;
  }

  public getCommonModals(): CommonModalsView | null {
    return this.commonModals;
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

    if (this.scheduleView) { this.scheduleView.destroy(); this.scheduleView = null; }
    if (this.attendanceView) { this.attendanceView.destroy(); this.attendanceView = null; }
    if (this.simulatorView) { this.simulatorView.destroy(); this.simulatorView = null; }
    if (this.profileView) { this.profileView.destroy(); this.profileView = null; }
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
    if (pendingVerifs > 0) {
      const notifBadge = document.createElement('span');
      notifBadge.className = 'notif-badge-pill';
      notifBadge.textContent = String(pendingVerifs);
      notifBtn.appendChild(notifBadge);
    }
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
    this.scheduleView = new ScheduleScreenView(screen);
  }

  private mountAttendanceScreen(): void {
    const screen = this.screenContainers.get('attendance');
    if (!screen) return;
    screen.innerHTML = '';
    this.attendanceView = new AttendanceScreenView(screen);
  }

  private mountSimulatorScreen(): void {
    const screen = this.screenContainers.get('simulator');
    if (!screen) return;
    screen.innerHTML = '';
    this.simulatorView = new SimulatorScreenView(screen);
  }

  private mountProfileScreen(): void {
    const screen = this.screenContainers.get('profile');
    if (!screen) return;
    screen.innerHTML = '';
    this.profileView = new ProfileScreenView(screen, {
      onTimeFormatChange: (is24h) => {
        if (this.homeNextClass) this.homeNextClass.updateTimeFormat(is24h);
        if (this.scheduleView) this.scheduleView.updateTimeFormat(is24h);
      },
      onNavigateAdmin: () => {
        this.switchTab('admin');
      },
      onNavigateHome: () => {
        this.switchTab('home');
      },
    });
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
