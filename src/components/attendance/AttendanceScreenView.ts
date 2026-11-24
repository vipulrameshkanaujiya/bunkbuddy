/**
 * BunkBuddy 2.0 — Attendance Screen View
 * 
 * 100% Faithful Duplication of Reference Attendance Screen (home-preview.html)
 * - Companion header with speech bubble & theme quick toggle
 * - Pending verification attention banner with Confirm & Dispute workflow
 * - NMC Eligibility Line (76% target buffer) with interactive popover & target indicator
 * - Primary subjects (Anatomy, Physiology, Biochemistry) theory/practical rings & skip stats
 * - Supplementary subjects (CFM, AETCOM)
 * - Historical monthly attendance breakdown (October, September, August)
 * - Download Attendance CSV report with animated progress bar
 */

import { HapticsService } from '../../services/haptics';

export class AttendanceScreenView {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public render(): void {
    this.container.innerHTML = `<!-- Attendance Header with Companion -->
      <header class="header">
        <div>
          <h1 class="greeting">Attendance</h1>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="theme-quick-btn notif-btn" id="attNotifBtn" aria-label="Notifications" title="Notifications" style="position:relative;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            <span class="notif-badge-pill hidden" id="attNotifBadge" style="display:none !important;"></span>
          </button>
          <button type="button" class="theme-quick-btn" id="attQuickThemeBtn" aria-label="Toggle light or dark theme" title="Toggle theme">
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
            <div class="companion-bubble" id="attCompanionBubble" role="status">Good job, Vipul!</div>
            <img src="./companion/idle.png" alt="" class="companion-img" id="attCompanionImg" />
          </div>
        </div>
      </header>

      <!-- 1. Ignored / Pending Verify Section (surfaces here if closed without action) -->
      <section class="pending-verify-card" id="pendingVerifyCard">
        <span class="pending-tag">ATTENTION</span>
        <div>
          <h2 style="font-size:16px;font-weight:600;">Attendance baseline updated</h2>
          <p style="font-size:14px;color:var(--muted);margin-top:2px;">Anatomy Theory updated to 24/30 (80%). Is this correct?</p>
        </div>
        <div class="btn-pair" style="margin-top:0;">
          <button type="button" class="btn-confirm" id="cardVerifyConfirm" style="min-height:40px;">Confirm</button>
          <button type="button" class="btn-dispute" id="cardVerifyDisputeBtn" style="min-height:40px;">Dispute</button>
        </div>
        <form class="dispute-form hidden" id="cardDisputeForm">
          <label for="cardIssueInput" style="font-size:13px;font-weight:500;">What looks wrong?</label>
          <textarea id="cardIssueInput" required placeholder="e.g. Anatomy practical count should be 14, not 12"></textarea>
          <button type="submit" class="btn-submit-dispute" style="min-height:40px;">Submit dispute</button>
        </form>
      </section>

      <!-- 2. Eligibility Line Card (75 + 1% Margin) -->
      <section class="eligibility-card border-beam-card" aria-label="Eligibility Line" style="position:relative;">
        <div class="border-beam" aria-hidden="true"></div>
        <!-- GlassyUI Glass Skeleton Loading Overlay during Recalculation -->
        <div id="attVerifySkeleton" class="glass-skeleton-overlay hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div class="glass-skeleton" style="height:16px;width:38%;border-radius:6px;"></div>
            <div class="glass-skeleton" style="height:18px;width:24%;border-radius:980px;"></div>
          </div>
          <div class="glass-skeleton" style="height:14px;width:100%;border-radius:7px;margin:10px 0;"></div>
          <div style="display:flex;justify-content:space-between;">
            <div class="glass-skeleton" style="height:12px;width:20%;border-radius:6px;"></div>
            <div class="glass-skeleton" style="height:12px;width:20%;border-radius:6px;"></div>
          </div>
        </div>
        <div class="eligi-head" style="margin-bottom: 8px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <h2 class="eligi-title">Eligibility Line</h2>
            <button type="button" id="btnEligiInfo" aria-label="Why 76% target? Explain concept" title="Why 76% target? Explain concept" style="background:none;border:none;padding:2px;cursor:pointer;color:var(--muted);display:inline-flex;align-items:center;border-radius:4px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4"></path>
                <path d="M12 8h.01"></path>
              </svg>
            </button>
          </div>
        <!-- Interactive Eligibility Info Popover (@anubra266/components/popover-1) -->
        <div class="eligi-popover" id="eligiPopover" role="tooltip">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <strong style="font-size:13px;color:var(--text);">Target 76% Safe Zone</strong>
            <button type="button" id="btnCloseEligiPopover" style="background:none;border:none;cursor:pointer;font-size:16px;color:var(--muted);">&times;</button>
          </div>
          <p style="font-size:12px;color:var(--muted);line-height:1.45;margin:0 0 8px 0;">
            NMC regulations require <strong>75% Theory</strong> &amp; <strong>80% Practical</strong> attendance to appear in University Exams.
          </p>
          <div style="font-size:11.5px;padding:6px 8px;background:rgba(52,199,89,0.12);color:#34C759;border-radius:6px;font-weight:600;">
            ✓ BunkBuddy adds a 1% safety buffer to prevent exam debarment from unexpected sick leave.
          </div>
        </div>

        </div>

        <div class="eligi-target-callout" style="position: relative; width: 100%; height: 16px; margin-bottom: 4px;">
          <span class="eligi-target-label" style="position: absolute; left: 76%; transform: translateX(-50%); font-family: var(--font-mono); font-size: 11px; font-weight: 600; color:var(--text); font-weight: 700; white-space: nowrap;">Target: 76%</span>
        </div>

        <div class="eligi-bar-wrap" aria-label="Current attendance: 81%, Target: 76%">
          <div class="eligi-bar-fill" style="width: 81%;"></div>
          <div class="eligi-target-line" title="76% Margin Line"></div>
        </div>

        <div class="eligi-legend" style="margin-top: 6px;">
          <span>0%</span>
          <span>Current: 81%</span>
        </div>

        <div class="eligi-subjects-stack" style="display: flex; flex-direction: column; gap: 10px; margin-top: 14px;">
          <!-- Anatomy Card -->
          <div class="subject-skip-card" style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span style="font-weight:700;font-size:16px;color:var(--text);">Anatomy</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;">
              <!-- Theory Column -->
              <div style="padding-right:14px;border-right:1px solid var(--border);">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Theory</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--text);">83%</span>
                </div>
                <div style="font-size:13px;color:var(--green);font-weight:700;">Can skip: 2</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Attend 8 of 10</div>
              </div>
              <!-- Practical Column -->
              <div style="padding-left:14px;">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Practical</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--text);">80%</span>
                </div>
                <div style="font-size:13px;color:var(--green);font-weight:700;">Can skip: 1</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Attend 4 of 5</div>
              </div>
            </div>
          </div>

          <!-- Physiology Card -->
          <div class="subject-skip-card" style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span style="font-weight:700;font-size:16px;color:var(--text);">Physiology</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;">
              <!-- Theory Column -->
              <div style="padding-right:14px;border-right:1px solid var(--border);">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Theory</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--text);">80%</span>
                </div>
                <div style="font-size:13px;color:var(--green);font-weight:700;">Can skip: 1</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Attend 9 of 10</div>
              </div>
              <!-- Practical Column -->
              <div style="padding-left:14px;">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Practical</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--text);">75%</span>
                </div>
                <div style="font-size:13px;color:#FF9500;font-weight:700;" class="can-skip-warn">Can skip: 0</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Must attend next 1</div>
              </div>
            </div>
          </div>

          <!-- Biochemistry Card -->
          <div class="subject-skip-card" style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span style="font-weight:700;font-size:16px;color:var(--text);">Biochemistry</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;">
              <!-- Theory Column -->
              <div style="padding-right:14px;border-right:1px solid var(--border);">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Theory</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--red);">70%</span>
                </div>
                <div style="font-size:13px;color:var(--red);font-weight:700;">Can skip: 0</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Must attend next 7</div>
              </div>
              <!-- Practical Column -->
              <div style="padding-left:14px;">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
                  <span style="font-weight:700;font-size:14px;color:var(--text);">Practical</span>
                  <span style="font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--text);">75%</span>
                </div>
                <div style="font-size:13px;color:#FF9500;font-weight:700;" class="can-skip-warn">Can skip: 0</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">Must attend next 1</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Primary Subjects (Expanded by Default) -->
      <section class="accordion">
        <button type="button" class="accordion-trigger" id="attPrimaryTrigger" aria-expanded="true">
          <span>Primary Subjects</span>
          <span class="accordion-chevron">▾</span>
        </button>
        <ul class="subject-list" id="attPrimaryList">
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Anatomy</span>
            </div>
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
                  <span class="ring-count">25/30</span>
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
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count">16/20</span>
                </div>
              </div>
            </div>
          </li>

          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Physiology</span>
            </div>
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
                  <span class="ring-count">28/36</span>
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
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count">19/22</span>
                </div>
              </div>
            </div>
          </li>

          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">Biochemistry</span>
            </div>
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
                  <span class="ring-count">18/25</span>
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
                  <span class="ring-label" style="display:block;">Practical</span>
                  <span class="ring-count">17/22</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <!-- 4. Supplementary Subjects (Collapsed by Default, Pie Chart Form) -->
      <section class="accordion">
        <button type="button" class="accordion-trigger" id="attSuppTrigger" aria-expanded="false">
          <span>Supplementary Subjects</span>
          <span class="accordion-chevron">▾</span>
        </button>
        <ul class="subject-list hidden" id="attSuppList">
          <!-- CFM: Clinical Posting instead of Practical -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">CFM (Community Medicine)</span>
            </div>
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
                  <span class="ring-count">21/25</span>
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
                  <span class="ring-count">14/16</span>
                </div>
              </div>
            </div>
          </li>

          <!-- AETCOM: Neither Practical nor Posting (Theory only) -->
          <li class="subject-item">
            <div class="subject-head">
              <span class="subject-name">AETCOM (Ethics)</span>
            </div>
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
                  <span class="ring-count">8/8</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <!-- 5. Past Attendance / Historical Data (Monthly in reverse chronological order) -->
      <section class="accordion">
        <button type="button" class="accordion-trigger" id="attPastTrigger" aria-expanded="false">
          <span>Past Attendance (Monthly Records)</span>
          <span class="accordion-chevron">▾</span>
        </button>
        <div class="past-list hidden" id="attPastList">
          
          <!-- Month 1: October 2026 (Latest - Expanded) -->
          <div class="month-acc-card">
            <button type="button" class="month-acc-trigger" data-month-target="monthOct2026" aria-expanded="true">
              <div class="month-title-wrap">
                <span class="month-name">October 2026</span>
                
              </div>
              <div class="month-right">
<span class="month-chevron">▾</span>
              </div>
            </button>
            <div class="month-body" id="monthOct2026">
              <!-- Anatomy -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Anatomy</span>
                  <button type="button" class="btn-subj-dl" data-subj="Anatomy" data-month="October 2026" title="Download Anatomy (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">24/28 (85.7%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">15/18 (83.3%)</span>
                  </div>
                </div>
              </div>
              <!-- Physiology -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Physiology</span>
                  <button type="button" class="btn-subj-dl" data-subj="Physiology" data-month="October 2026" title="Download Physiology (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">26/32 (81.3%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">17/20 (85.0%)</span>
                  </div>
                </div>
              </div>
              <!-- Biochemistry -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Biochemistry</span>
                  <button type="button" class="btn-subj-dl" data-subj="Biochemistry" data-month="October 2026" title="Download Biochemistry (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">19/24 (79.2%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">16/20 (80.0%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Month 2: September 2026 (Collapsed) -->
          <div class="month-acc-card">
            <button type="button" class="month-acc-trigger" data-month-target="monthSep2026" aria-expanded="false">
              <div class="month-title-wrap">
                <span class="month-name">September 2026</span>
                
              </div>
              <div class="month-right">
<span class="month-chevron">▾</span>
              </div>
            </button>
            <div class="month-body hidden" id="monthSep2026">
              <!-- Anatomy -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Anatomy</span>
                  <button type="button" class="btn-subj-dl" data-subj="Anatomy" data-month="October 2026" title="Download Anatomy (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">22/26 (84.6%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">14/16 (87.5%)</span>
                  </div>
                </div>
              </div>
              <!-- Physiology -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Physiology</span>
                  <button type="button" class="btn-subj-dl" data-subj="Physiology" data-month="October 2026" title="Download Physiology (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">24/30 (80.0%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">16/18 (88.8%)</span>
                  </div>
                </div>
              </div>
              <!-- Biochemistry -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Biochemistry</span>
                  <button type="button" class="btn-subj-dl" data-subj="Biochemistry" data-month="October 2026" title="Download Biochemistry (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">17/22 (77.3%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">14/18 (77.8%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Month 3: August 2026 (Foundation Baseline - Collapsed) -->
          <div class="month-acc-card">
            <button type="button" class="month-acc-trigger" data-month-target="monthAug2026" aria-expanded="false">
              <div class="month-title-wrap">
                <span class="month-name">August 2026</span>
                
              </div>
              <div class="month-right">
<span class="month-chevron">▾</span>
              </div>
            </button>
            <div class="month-body hidden" id="monthAug2026">
              <!-- Anatomy -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Anatomy</span>
                  <button type="button" class="btn-subj-dl" data-subj="Anatomy" data-month="October 2026" title="Download Anatomy (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">20/22 (90.9%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">12/14 (85.7%)</span>
                  </div>
                </div>
              </div>
              <!-- Physiology -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Physiology</span>
                  <button type="button" class="btn-subj-dl" data-subj="Physiology" data-month="October 2026" title="Download Physiology (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">22/24 (91.7%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">14/15 (93.3%)</span>
                  </div>
                </div>
              </div>
              <!-- Biochemistry -->
              <div class="past-subj-row">
                <div class="past-subj-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="past-subj-name">Biochemistry</span>
                  <button type="button" class="btn-subj-dl" data-subj="Biochemistry" data-month="October 2026" title="Download Biochemistry (Oct 2026) records (PDF/Excel)">Download</button>
                </div>
                <div class="past-subj-grid">
                  <div class="past-type-box">
                    <span class="past-type-label">Theory</span>
                    <span class="past-type-stat">16/20 (80.0%)</span>
                  </div>
                  <div class="past-type-box">
                    <span class="past-type-label">Practical</span>
                    <span class="past-type-stat">13/16 (81.3%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    this.bindEvents();
  }

  private bindEvents(): void {
    // Companion click toggle
    const compWrap = this.container.querySelector('.companion-wrap');
    const compBubble = this.container.querySelector('#attCompanionBubble');
    const compImg = this.container.querySelector('#attCompanionImg');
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
    const themeBtn = this.container.querySelector('#attQuickThemeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        HapticsService.light();
        const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const next = curTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
      });
    }

    // Pending verify card
    const pendingCard = this.container.querySelector('#pendingVerifyCard') as HTMLElement;
    const confirmBtn = this.container.querySelector('#cardVerifyConfirm');
    const disputeBtn = this.container.querySelector('#cardVerifyDisputeBtn');
    const disputeForm = this.container.querySelector('#cardDisputeForm');
    const attBadge = document.getElementById('attBadge');

    if (confirmBtn && pendingCard) {
      confirmBtn.addEventListener('click', () => {
        HapticsService.success();
        pendingCard.classList.add('hidden');
        if (attBadge) attBadge.classList.add('hidden');

        // GlassyUI Glass Skeleton shimmer pulse
        const skel = this.container.querySelector('#attVerifySkeleton') as HTMLElement;
        if (skel) {
          skel.classList.remove('hidden');
          setTimeout(() => {
            skel.classList.add('hidden');
          }, 550);
        }
      });
    }

    if (disputeBtn && disputeForm) {
      disputeBtn.addEventListener('click', () => {
        HapticsService.light();
        disputeBtn.classList.add('hidden');
        disputeForm.classList.remove('hidden');
        const input = this.container.querySelector('#cardIssueInput') as HTMLTextAreaElement;
        if (input) input.focus();
      });
    }

    if (disputeForm && pendingCard) {
      disputeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        HapticsService.light();
        pendingCard.classList.add('hidden');
        if (attBadge) attBadge.classList.add('hidden');
      });
    }

    // Eligibility Popover
    const btnEligiInfo = this.container.querySelector('#btnEligiInfo');
    const eligiPopover = this.container.querySelector('#eligiPopover');
    const btnClosePopover = this.container.querySelector('#btnCloseEligiPopover');

    if (btnEligiInfo && eligiPopover) {
      btnEligiInfo.addEventListener('click', (e) => {
        e.preventDefault();
        HapticsService.light();
        eligiPopover.classList.toggle('show');
      });
    }
    if (btnClosePopover && eligiPopover) {
      btnClosePopover.addEventListener('click', () => {
        eligiPopover.classList.remove('show');
      });
    }

    // Primary & Supp & Past Accordions
    this.wireAccordion('attPrimaryTrigger', 'attPrimaryList');
    this.wireAccordion('attSuppTrigger', 'attSuppList');
    this.wireAccordion('attPastTrigger', 'attPastList');

    // Monthly historical cards accordion
    const pastList = this.container.querySelector('#attPastList');
    if (pastList) {
      pastList.querySelectorAll('.month-card-header').forEach((head) => {
        head.addEventListener('click', () => {
          HapticsService.light();
          const card = head.closest('.month-history-card');
          if (card) {
            const body = card.querySelector('.month-card-body');
            const chev = card.querySelector('.month-chevron');
            if (body) body.classList.toggle('hidden');
            if (chev) chev.classList.toggle('open');
          }
        });
      });
    }

    // CSV Download
    const btnDl = this.container.querySelector('#btnDownloadAttendance');
    if (btnDl) {
      btnDl.addEventListener('click', () => {
        if (btnDl.classList.contains('downloading') || btnDl.classList.contains('downloaded')) return;
        HapticsService.light();
        btnDl.classList.add('downloading');

        const progressBar = btnDl.querySelector('.dl-progress-bar') as HTMLElement;
        const label = btnDl.querySelector('.btn-dl-label');

        let progress = 0;
        const dlInterval = setInterval(() => {
          progress += 25;
          if (progressBar) progressBar.style.width = progress + '%';
          if (label) label.textContent = `Downloading (${progress}%)…`;

          if (progress >= 100) {
            clearInterval(dlInterval);
            btnDl.classList.remove('downloading');
            btnDl.classList.add('downloaded');
            if (label) label.textContent = 'Downloaded ✓';
            HapticsService.success();

            const exportCsv = [
              'AIIMS Patna MBBS Batch 2026 - Academic Attendance Summary',
              `Student: Vipul Kumar | Roll: 24082 | Generated: ${new Date().toLocaleDateString('en-IN')}`,
              '',
              'Subject,Component,Attended,Total,Percentage,NMC Requirement,Status',
              'Anatomy,Theory,25,30,83.3%,75%,Eligible',
              'Anatomy,Practical,16,20,80.0%,80%,Eligible',
              'Physiology,Theory,28,36,77.8%,75%,Eligible',
              'Physiology,Practical,19,22,86.4%,80%,Eligible',
              'Biochemistry,Theory,18,25,72.0%,75%,At Risk (Warning)',
              'Biochemistry,Practical,17,22,77.3%,80%,At Risk (Warning)',
              '',
              'Gross Anatomy (Dissection),Dissection,14,17,82.4%,80%,Eligible',
              'Histology (Microscopy),Microscopy,6,7,85.7%,80%,Eligible',
              'Hematology Lab,Lab,8,9,88.9%,80%,Eligible',
              'Clinical Skills Lab,Practical,7,8,87.5%,80%,Eligible',
              'Clinical Biochemistry,Practical,6,8,75.0%,80%,At Risk',
              'Molecular Biology Lab,Lab,5,6,83.3%,80%,Eligible'
            ].join('\n');

            const blob = new Blob([exportCsv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `BunkBuddy_Attendance_AIIMS_Patna_${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setTimeout(() => {
              btnDl.classList.remove('downloaded');
              if (progressBar) progressBar.style.width = '0%';
              if (label) label.textContent = 'Download Attendance (PDF/Excel)';
            }, 2800);
          }
        }, 160);
      });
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
