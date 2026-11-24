/**
 * BunkBuddy 2.0 — Simulator Screen View
 * 
 * 100% Faithful Duplication of Reference Simulator Screen (home-preview.html)
 * - Companion header with speech bubble & theme quick toggle
 * - Mode segmented control: Vacation Planner vs Quick Bunk
 * - Vacation Planner: saved plans (Diwali, Midterm, Combined), start/end date inputs, preset chips
 * - Quick Bunk: Skip next 2 days button, per-subject theory/practical +/- steppers
 * - Verdict card (SAFE / TIGHT / UNSAFE) with projected attendance, missed classes/hours, buffer
 * - Per-subject projected rings accordion (Anatomy, Physiology, Biochemistry, CFM)
 * - Official timetable statutory disclaimer
 */

import { HapticsService } from '../../services/haptics';

export class SimulatorScreenView {
  private container: HTMLElement;

  private quickSkips: { [key: string]: number; anat_t: number; anat_p: number; phys_t: number; phys_p: number; bioc_t: number } = {
    anat_t: 0,
    anat_p: 0,
    phys_t: 0,
    phys_p: 0,
    bioc_t: 0,
  };

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public render(): void {
    this.container.innerHTML = `<!-- Simulator Header with Companion -->
      <header class="header">
        <div>
          <h1 class="greeting">Simulator</h1>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="theme-quick-btn notif-btn" id="simNotifBtn" aria-label="Notifications" title="Notifications" style="position:relative;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            <span class="notif-badge-pill hidden" id="simNotifBadge" style="display:none !important;"></span>
          </button>
          <button type="button" class="theme-quick-btn" id="simQuickThemeBtn" aria-label="Toggle light or dark theme" title="Toggle theme">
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
          <div class="companion-wrap">
            <div class="companion-bubble" id="simCompanionBubble" role="status">Looks safe to travel!</div>
            <img src="./companion/idle.png" alt="" class="companion-img" id="simCompanionImg" />
          </div>
        </div>
      </header>

      <!-- 1. Top Mode Segmented Control: Vacation vs Quick Bunk -->
      <div class="cal-top" style="justify-content: center;">
        <div class="seg-group glass-segmented" role="tablist" aria-label="Simulation mode">
          <button type="button" class="seg-btn active" id="modeVacationBtn" role="tab" aria-selected="true">Vacation Planner</button>
          <button type="button" class="seg-btn" id="modeQuickBtn" role="tab" aria-selected="false">Quick Bunk</button>
        </div>
      </div>

      <!-- 2A. Vacation Planner Card -->
      <section class="sim-card" id="vacationSection">


        <div class="date-grid">
          <div class="date-field">
            <label for="simStartDate">Start Date</label>
            <input type="date" class="date-input" id="simStartDate" value="2026-11-20" />
          </div>
          <div class="date-field">
            <label for="simEndDate">End Date</label>
            <input type="date" class="date-input" id="simEndDate" value="2026-11-25" />
          </div>
        </div>



        <button type="button" class="btn-sim-action" id="btnRunSim">
          <span>Simulate Leave Impact</span>
        </button>
      </section>

      <!-- 2B. Quick Bunk Card (Alternative View) -->
      <section class="sim-card hidden" id="quickBunkSection">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="font-size:16px;font-weight:600;">How many classes can you miss?</h2>
            <button type="button" class="chip-btn" id="btnBunk2Days" style="font-size:12px;padding:3px 8px;">Skip Next 2 Days</button>
          </div>
          <p style="font-size:12px;color:var(--muted);margin-top:4px;line-height:1.4;">
            Simulate missing classes. Tap preset or adjust counts below:
          </p>
        </div>
        <div class="stepper-list">
          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Anatomy Theory</span>
              <span class="stepper-sub">Current: 25/30 (83.3%)</span>
            </div>
            <div class="stepper-ctrls">
              <button type="button" class="step-btn" data-subj="anat_t" data-step="-1">−</button>
              <span class="step-num" id="step_anat_t">0</span>
              <button type="button" class="step-btn" data-subj="anat_t" data-step="1">+</button>
            </div>
          </div>

          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Anatomy Practical</span>
              <span class="stepper-sub">Current: 16/20 (80.0%)</span>
            </div>
            <div class="stepper-ctrls">
              <button type="button" class="step-btn" data-subj="anat_p" data-step="-1">−</button>
              <span class="step-num" id="step_anat_p">0</span>
              <button type="button" class="step-btn" data-subj="anat_p" data-step="1">+</button>
            </div>
          </div>

          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Physiology Theory</span>
              <span class="stepper-sub">Current: 28/36 (77.8%)</span>
            </div>
            <div class="stepper-ctrls">
              <button type="button" class="step-btn" data-subj="phys_t" data-step="-1">−</button>
              <span class="step-num" id="step_phys_t">0</span>
              <button type="button" class="step-btn" data-subj="phys_t" data-step="1">+</button>
            </div>
          </div>

          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Physiology Practical</span>
              <span class="stepper-sub">Current: 19/22 (86.4%)</span>
            </div>
            <div class="stepper-ctrls">
              <button type="button" class="step-btn" data-subj="phys_p" data-step="-1">−</button>
              <span class="step-num" id="step_phys_p">0</span>
              <button type="button" class="step-btn" data-subj="phys_p" data-step="1">+</button>
            </div>
          </div>

          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Biochemistry Theory</span>
              <span class="stepper-sub">Current: 18/25 (72.0%)</span>
            </div>
            <div class="stepper-ctrls">
              <button type="button" class="step-btn" data-subj="bioc_t" data-step="-1">−</button>
              <span class="step-num" id="step_bioc_t">0</span>
              <button type="button" class="step-btn" data-subj="bioc_t" data-step="1">+</button>
            </div>
          </div>
        </div>

        <!-- Action Button: Simulate Bunk Impact (Inside Quick Bunk section only, Decision D104) -->
        <div style="margin: 14px 0 4px 0;">
          <button type="button" class="btn-sim-action" id="btnRunQuickSim">
            <span>Simulate Bunk Impact</span>
          </button>
        </div>
      </section>

      

      <!-- 4. Per-Subject Projected Rings (Pie Chart Form) -->
      <section class="accordion">
        <button type="button" class="accordion-trigger" id="simSubjectsTrigger" aria-expanded="true">
          <span>Subject Projections</span>
          <span class="accordion-chevron">▾</span>
        </button>
        <ul class="subject-list" id="simSubjectsList">
          <!-- Anatomy -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Anatomy</span></div>
            <div class="rings-grid">
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_anat_t" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Theory</span>
                  <span class="ring-count" id="frac_anat_t">25/32</span>
                </div>
              </div>
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_anat_p" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count" id="frac_anat_p">16/21</span>
                </div>
              </div>
            </div>
          </li>

          <!-- Physiology -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Physiology</span></div>
            <div class="rings-grid">
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_phys_t" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Theory</span>
                  <span class="ring-count" id="frac_phys_t">28/37</span>
                </div>
              </div>
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_phys_p" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count" id="frac_phys_p">19/23</span>
                </div>
              </div>
            </div>
          </li>

          <!-- Biochemistry -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Biochemistry</span></div>
            <div class="rings-grid">
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_bioc_t" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Theory</span>
                  <span class="ring-count" id="frac_bioc_t">18/26</span>
                </div>
              </div>
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct" stroke-linecap="round" id="ring_bioc_p" ><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count" id="frac_bioc_p">17/23</span>
                </div>
              </div>
            </div>
          </li>

          <!-- CFM: Clinical Posting -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">CFM (Community Medicine)</span></div>
            <div class="rings-grid">
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct"><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Theory</span>
                  <span class="ring-count">21/26</span>
                </div>
              </div>
              <div class="ring-item">
                <div class="ring-box">
                  <svg width="52" height="52" viewBox="0 0 48 48">
                    <circle class="ring-track" cx="24" cy="24" r="19.5" />
                    <circle class="ring-fill" cx="24" cy="24" r="19.5" stroke-dasharray="122.5" stroke-dashoffset="24.5" stroke-width="4.5" stroke-linecap="round" />
                  </svg>
                  <span class="ring-pct"><span class="ring-val">80</span><span class="ring-sym">%</span></span>
                </div>
                <div>
                  <span class="ring-label" style="display:block;">Posting</span>
                  <span class="ring-count">14/17</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>



      <!-- 6. Official Timetable Disclaimer -->`;
    this.bindEvents();
  }

  private bindEvents(): void {
    // Companion click toggle
    const compWrap = this.container.querySelector('.companion-wrap');
    const compBubble = this.container.querySelector('#simCompanionBubble');
    const compImg = this.container.querySelector('#simCompanionImg');
    if (compWrap && compBubble) {
      compWrap.addEventListener('click', () => {
        const isShown = compBubble.classList.contains('show');
        compBubble.classList.toggle('show', !isShown);
        if (compImg) {
          compImg.classList.add('pop');
          setTimeout(() => compImg.classList.remove('pop'), 200);
        }
      });
    }

    // Quick theme toggle
    const themeBtn = this.container.querySelector('#simQuickThemeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        HapticsService.light();
        const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const next = curTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
      });
    }

    // Top Mode Segmented Control: Vacation vs Quick Bunk
    const modeVacationBtn = this.container.querySelector('#modeVacationBtn');
    const modeQuickBtn = this.container.querySelector('#modeQuickBtn');
    const vacationSection = this.container.querySelector('#vacationSection');
    const quickBunkSection = this.container.querySelector('#quickBunkSection');

    if (modeVacationBtn && modeQuickBtn && vacationSection && quickBunkSection) {
      modeVacationBtn.addEventListener('click', () => {
        HapticsService.light();
        modeVacationBtn.classList.add('active');
        modeQuickBtn.classList.remove('active');
        modeVacationBtn.setAttribute('aria-selected', 'true');
        modeQuickBtn.setAttribute('aria-selected', 'false');
        vacationSection.classList.remove('hidden');
        quickBunkSection.classList.add('hidden');
      });

      modeQuickBtn.addEventListener('click', () => {
        HapticsService.light();
        modeQuickBtn.classList.add('active');
        modeVacationBtn.classList.remove('active');
        modeQuickBtn.setAttribute('aria-selected', 'true');
        modeVacationBtn.setAttribute('aria-selected', 'false');
        quickBunkSection.classList.remove('hidden');
        vacationSection.classList.add('hidden');
      });
    }

    // Vacation Planner Inputs & Saved Plans
    const plan1Btn = this.container.querySelector('#plan1Btn');
    const plan2Btn = this.container.querySelector('#plan2Btn');
    const planCombinedBtn = this.container.querySelector('#planCombinedBtn');
    const simStartDate = this.container.querySelector('#simStartDate') as HTMLInputElement;
    const simEndDate = this.container.querySelector('#simEndDate') as HTMLInputElement;

    const setActivePlan = (plan: 'plan1' | 'plan2' | 'combined') => {
      HapticsService.light();
      [plan1Btn, plan2Btn, planCombinedBtn].forEach((b) => b?.classList.remove('active'));
      if (plan === 'plan1' && simStartDate && simEndDate) {
        plan1Btn?.classList.add('active');
        simStartDate.value = '2026-11-20';
        simEndDate.value = '2026-11-25';
      } else if (plan === 'plan2' && simStartDate && simEndDate) {
        plan2Btn?.classList.add('active');
        simStartDate.value = '2026-12-05';
        simEndDate.value = '2026-12-09';
      } else if (plan === 'combined' && simStartDate && simEndDate) {
        planCombinedBtn?.classList.add('active');
        simStartDate.value = '2026-11-20';
        simEndDate.value = '2026-12-09';
      }
      this.runVacationSim();
    };

    if (plan1Btn) plan1Btn.addEventListener('click', () => setActivePlan('plan1'));
    if (plan2Btn) plan2Btn.addEventListener('click', () => setActivePlan('plan2'));
    if (planCombinedBtn) planCombinedBtn.addEventListener('click', () => setActivePlan('combined'));

    // Preset chips
    this.container.querySelectorAll('.chip-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        HapticsService.light();
        const p = (btn as HTMLElement).dataset.preset;
        if (simStartDate && simEndDate) {
          if (p === 'weekend') {
            simStartDate.value = '2026-11-20';
            simEndDate.value = '2026-11-22';
          } else if (p === 'midterm') {
            simStartDate.value = '2026-11-20';
            simEndDate.value = '2026-11-26';
          } else if (p === 'winter') {
            simStartDate.value = '2026-12-24';
            simEndDate.value = '2027-01-02';
          }
          this.runVacationSim();
        }
      });
    });

    // Run Vacation Sim Button
    const btnRunSim = this.container.querySelector('#btnRunSim');
    if (btnRunSim) {
      btnRunSim.addEventListener('click', () => {
        HapticsService.light();
        this.runVacationSim();
      });
    }

    // Quick Bunk: Skip Next 2 Days button
    const btnBunk2Days = this.container.querySelector('#btnBunk2Days');
    if (btnBunk2Days) {
      btnBunk2Days.addEventListener('click', () => {
        HapticsService.warning();
        this.quickSkips.anat_t = 1;
        this.quickSkips.anat_p = 1;
        this.quickSkips.phys_t = 1;
        this.quickSkips.phys_p = 1;
        this.quickSkips.bioc_t = 2;
        Object.keys(this.quickSkips).forEach((k) => {
          const el = this.container.querySelector(`#step_${k}`);
          if (el) el.textContent = String(this.quickSkips[k]);
        });
        this.updateVerdictUI(
          'unsafe',
          'Not safe: Debarment risk',
          'Missing 2 days puts Biochemistry below 76%.',
          6,
          9,
          74.2,
          '0 skips'
        );
      });
    }

    // Quick Bunk Steppers (+ / -)
    this.container.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        HapticsService.light();
        const subj = (btn as HTMLElement).dataset.subj;
        const step = Number((btn as HTMLElement).dataset.step);
        if (subj && this.quickSkips[subj] !== undefined) {
          this.quickSkips[subj] = Math.max(0, this.quickSkips[subj] + step);
          const numEl = this.container.querySelector(`#step_${subj}`);
          if (numEl) numEl.textContent = String(this.quickSkips[subj]);
        }
      });
    });

    // Run Quick Sim Action Button
    const btnRunQuickSim = this.container.querySelector('#btnRunQuickSim');
    if (btnRunQuickSim) {
      btnRunQuickSim.addEventListener('click', () => {
        HapticsService.light();
        this.applyQuickBunkSimulation();
      });
    }

    // Accordions
    this.wireAccordion('simSubjectsTrigger', 'simSubjectsList');
    this.wireAccordion('simSuggestTrigger', 'simSuggestList');
  }

  private runVacationSim(): void {
    const simStartDate = this.container.querySelector('#simStartDate') as HTMLInputElement;
    const simEndDate = this.container.querySelector('#simEndDate') as HTMLInputElement;
    if (!simStartDate || !simEndDate || !simStartDate.value || !simEndDate.value) return;

    const d1 = new Date(simStartDate.value);
    const d2 = new Date(simEndDate.value);
    const diffDays = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1);

    let missed = Math.min(24, Math.max(2, Math.round(diffDays * 1.5)));
    if (diffDays >= 10) missed = 14;
    else if (diffDays <= 3) missed = 3;

    const hours = Math.round(missed * 1.5);

    if (diffDays <= 4) {
      this.updateVerdictUI('safe', 'Safe to take leave', 'All subjects stay above 76% (+4 skips buffer).', missed, hours, 80.2, '+4 skips');
    } else if (diffDays <= 7) {
      this.updateVerdictUI('tight', 'Caution: Tight margin', 'Physiology is close to 76%. Only 1 skip left.', missed, hours, 77.4, '+1 skip');
    } else {
      this.updateVerdictUI('unsafe', 'Not safe: Debarment risk', 'Biochemistry falls below 76%. Do not miss.', missed, hours, 72.5, '0 skips');
    }
  }

  private applyQuickBunkSimulation(): void {
    const totalSkips = Object.values(this.quickSkips).reduce((a, b) => a + b, 0);
    if (this.quickSkips.bioc_t > 0 || totalSkips > 5) {
      this.updateVerdictUI('unsafe', 'Not safe: Debarment risk', 'Biochemistry falls below 76%. Attendance required.', totalSkips, Math.round(totalSkips * 1.5), 73.1, '0 skips');
    } else if (totalSkips > 2) {
      this.updateVerdictUI('tight', 'Caution: Tight margin', 'Only 1 skip buffer remains.', totalSkips, Math.round(totalSkips * 1.5), 76.8, '+1 skip');
    } else if (totalSkips > 0) {
      this.updateVerdictUI('safe', 'Safe to skip', 'All subjects stay above 76%.', totalSkips, Math.round(totalSkips * 1.5), 80.1, '+3 skips');
    } else {
      this.updateVerdictUI('safe', 'Safe to take leave', 'All subjects stay above 76% (+4 skips buffer).', 0, 0, 81.4, '+4 skips');
    }
  }

  private updateVerdictUI(
    verdict: 'safe' | 'tight' | 'unsafe',
    msg: string,
    sub: string,
    missedCount: number,
    hours: number,
    projAvg: number,
    buffer: string
  ): void {
    const card = this.container.querySelector('#simVerdictCard');
    const badge = this.container.querySelector('#simVerdictBadge');
    const msgEl = this.container.querySelector('#simVerdictMsg');
    const subEl = this.container.querySelector('#simVerdictSub');
    const compBubble = this.container.querySelector('#simCompanionBubble');
    const compImg = this.container.querySelector('#simCompanionImg') as HTMLImageElement;

    if (card) card.className = `verdict-card ${verdict}`;
    if (badge) {
      badge.className = `verdict-badge ${verdict}`;
      badge.textContent = verdict.toUpperCase();
    }
    if (msgEl) msgEl.textContent = msg;
    if (subEl) subEl.textContent = sub;

    const statMissedEl = this.container.querySelector('#statMissed');
    if (statMissedEl) statMissedEl.textContent = String(missedCount);
    const statHoursEl = this.container.querySelector('#statHours');
    if (statHoursEl) statHoursEl.textContent = `${hours} hrs`;
    const projEl = this.container.querySelector('#statProjAvg') as HTMLElement;
    if (projEl) {
      projEl.textContent = `${projAvg.toFixed(1)}%`;
      projEl.style.color = verdict === 'safe' ? 'var(--green)' : verdict === 'tight' ? 'var(--text)' : 'var(--red)';
    }
    const statBufferEl = this.container.querySelector('#statBuffer');
    if (statBufferEl) statBufferEl.textContent = buffer;

    if (compImg && compBubble) {
      compImg.classList.add('pop');
      setTimeout(() => compImg.classList.remove('pop'), 200);

      if (verdict === 'safe') {
        compImg.src = './companion/success.png';
        compBubble.textContent = 'Looks safe to travel, Vipul!';
        compBubble.classList.add('show');
      } else if (verdict === 'unsafe') {
        compImg.src = './companion/warning.png';
        compBubble.textContent = 'Careful, Vipul! This drops below 76%!';
        compBubble.classList.add('show');
      } else {
        compImg.src = './companion/idle.png';
        compBubble.textContent = 'Tight buffer. Avoid missing extra classes.';
        compBubble.classList.add('show');
      }
    }
  }

  private wireAccordion(trigId: string, listId: string): void {
    const trig = this.container.querySelector('#' + trigId);
    const list = this.container.querySelector('#' + listId);
    if (!trig || !list) return;
    trig.addEventListener('click', () => {
      HapticsService.light();
      const exp = trig.getAttribute('aria-expanded') === 'true';
      trig.setAttribute('aria-expanded', String(!exp));
      list.classList.toggle('hidden', exp);
    });
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
