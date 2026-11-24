/**
 * BunkBuddy 2.0 — Profile & Settings Screen View
 * 
 * 100% Faithful Duplication of Reference Profile Screen (home-preview.html)
 * - Companion header with speech bubble & theme quick toggle
 * - Student profile identity card (Vipul, Roll 24082, 1st Proff, fixed Gmail ID)
 * - Interactive edit profile drawer (Name, Photo upload, Cancel, Save)
 * - Preferences: Notifications Apple switch (51x31px), Appearance (System/Light/Dark),
 *   Clock format (12h/24h), Birthday broadcast Apple switch (51x31px), Auto-present Apple switch
 * - Support: Help center link, Community donation card (UPI vipul@oksbi), Student feedback form
 * - Admin Access Portal link to Staff Admin Console
 * - Local offline cache purge & DPDP Act 2023 Account & Data Erasure modal
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';

export interface ProfileScreenViewOptions {
  onTimeFormatChange?: (is24Hour: boolean) => void;
  onNavigateAdmin?: () => void;
  onNavigateHome?: () => void;
}

export class ProfileScreenView {
  private container: HTMLElement;
  private options?: ProfileScreenViewOptions;

  constructor(container: HTMLElement, options?: ProfileScreenViewOptions) {
    this.container = container;
    this.options = options;
    this.render();
  }

  public render(): void {
    this.container.innerHTML = `<!-- Profile / Settings Header with Companion (Matching Schedule/Attendance/Simulator) -->
      <header class="header">
        <div>
          <h1 class="greeting">Settings</h1>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="theme-quick-btn notif-btn" id="profNotifBtn" aria-label="Notifications" title="Notifications" style="position:relative;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            <span class="notif-badge-pill hidden" id="profHeaderNotifBadge" style="display:none !important;"></span>
          </button>
          <button type="button" class="theme-quick-btn" id="profQuickThemeBtn" aria-label="Toggle light or dark theme" title="Toggle theme">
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
            <div class="companion-bubble" id="profileCompanionBubble" role="status">Always here to help, Vipul!</div>
            <img src="./companion/idle.png" alt="" class="companion-img" id="profileCompanionImg" />
          </div>
        </div>
      </header>

        <!-- Student Profile Identity Banner Card (AIIMS Patna removed, Roll No & 1st Proff on separate lines) -->
        <div class="settings-group-card" style="padding:14px;margin-bottom:10px;display:flex;align-items:center;gap:12px;">
          <div style="position:relative;">
            <div class="profile-avatar" id="profileAvatarDisplay" style="width:52px;height:52px;border-radius:999px;overflow:hidden;cursor:pointer;border:2px solid var(--border);" title="Tap to upload custom profile photo">
              <img id="profileAvatarImg" src="https://lh3.googleusercontent.com/a/default-user=s120" alt="Vipul" style="display:block;width:100%;height:100%;object-fit:cover;" />
            </div>
            <input type="file" id="avatarFileInput" accept="image/*" style="display:none;" />
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <h2 class="profile-name" id="profileNameDisplay" style="margin:0;font-size:16px;font-weight:700;color:var(--text);">Vipul</h2>
              <button type="button" class="chip-btn btn-progress-upload" id="btnUploadPhoto" aria-label="Edit Profile" title="Edit Profile" style="width:28px;height:28px;padding:0;border-radius:980px;display:inline-flex;align-items:center;justify-content:center;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
            </div>
            <div style="font-size:12.5px;color:var(--muted);margin-top:3px;font-weight:500;" id="profileRollDisplay">Roll No. 24082</div>
            <div style="font-size:12px;color:var(--muted);margin-top:1px;" id="profileCohortDisplay">1st Proff MBBS (2026)</div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;font-family:monospace,sans-serif;" id="profileEmailDisplay">vipul.mbbs24@gmail.com</div>
          </div>
        </div>

        <!-- Interactive Edit Profile Section (Triggered on 'Edit' click: Name and Profile Photo) -->
        <div class="settings-group-card hidden" id="editProfileSection" style="padding:14px;margin-bottom:12px;background:var(--bg-card);border:1px solid var(--border);">
          <div style="font-size:13.5px;font-weight:700;margin-bottom:10px;color:var(--text);display:flex;align-items:center;justify-content:space-between;">
            <span>Edit Profile</span>
            <!-- Redundant top Cancel removed in favor of bottom action row Cancel -->
          </div>
          
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <div style="position:relative;">
              <div class="profile-avatar" id="editAvatarPreview" style="width:52px;height:52px;border-radius:999px;overflow:hidden;border:2px solid var(--border);cursor:pointer;" title="Tap to choose photo">
                <img id="editAvatarImg" src="https://lh3.googleusercontent.com/a/default-user=s120" alt="Vipul" style="display:block;width:100%;height:100%;object-fit:cover;" />
              </div>
            </div>
            <div style="flex:1;">
              <button type="button" class="chip-btn" id="btnChoosePhotoFromEdit" style="padding:5px 12px;font-size:11.5px;border-radius:980px;display:inline-flex;align-items:center;gap:4px;font-weight:600;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                <span>Change Photo</span>
              </button>
              <div style="font-size:11px;color:var(--muted);margin-top:3px;">JPG, PNG or WebP</div>
            </div>
          </div>

          <div style="margin-bottom:12px;">
            <label for="editProfileNameInput" style="display:block;font-size:11.5px;font-weight:600;color:var(--muted);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.04em;">Full Name</label>
            <input type="text" id="editProfileNameInput" value="Vipul" class="admin-search-input" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:600;" placeholder="Enter your name" />
          </div>

          <!-- Decision D105: Non-editable / Fixed Email -->
          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <label for="editProfileEmailInput" style="display:block;font-size:11.5px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Gmail ID</label>
              <span style="font-size:10.5px;font-weight:600;color:var(--muted);display:inline-flex;align-items:center;gap:3px;">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                Fixed
              </span>
            </div>
            <input type="email" id="editProfileEmailInput" value="vipul.mbbs24@gmail.com" readonly tabindex="-1" class="admin-search-input" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:600;background:var(--bg-hover);color:var(--muted);border:1px solid var(--border);cursor:not-allowed;opacity:0.85;" placeholder="vipul.mbbs24@gmail.com" />
            <div style="font-size:10.5px;color:var(--muted);margin-top:3px;opacity:0.8;">Institutional email is permanently fixed to your verified Google Workspace account.</div>
          </div>

          <!-- Decision D101 / D105: Cancel button left to Save Changes -->
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn-dispute" id="btnCancelEditProfileBottom" style="padding:7px 14px;font-size:12px;border-radius:980px;font-weight:600;">Cancel</button>
            <button type="button" class="btn-primary" id="btnSaveProfileInfo" style="padding:7px 16px;font-size:12px;border-radius:980px;font-weight:600;">Save Changes</button>
          </div>
        </div>

        <!-- 1. PREFERENCES Section (ACCOUNT section completely removed) -->
        <div class="settings-section-header">PREFERENCES</div>
        <div class="settings-group-card">
          <!-- Notifications with ON/OFF Apple Toggle Switch -->
          <div class="settings-row">
            <div class="settings-row-left" onclick="openNotifModal();" style="cursor:pointer;" title="Click to view notifications">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
              </div>
              <span class="settings-row-title">Notifications</span>
              <span class="notif-badge-pill hidden" id="profileNotifBadge" style="display:none !important;"></span>
            </div>
            <div class="settings-row-right">
              <button type="button" class="switch-btn apple-switch" id="profNotifToggleSwitch" role="switch" aria-checked="true" aria-label="Toggle notifications on or off">
                <span class="switch-knob apple-switch-knob" id="profNotifToggleKnob"></span>
              </button>
            </div>
          </div>

          <!-- Language (chevron '>' removed) -->
          <div class="settings-row" onclick="showToast('Current language: English (Default)');">
            <div class="settings-row-left">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              </div>
              <span class="settings-row-title">Language</span>
            </div>
            <div class="settings-row-right">
              <span style="font-weight:500;">English</span>
            </div>
          </div>

          <!-- Appearance -->
          <div class="settings-row" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:8px;">
            <div class="settings-row-left" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;">
              <div class="settings-icon-box" style="flex-shrink:0;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              </div>
              <span class="settings-row-title" style="white-space:nowrap;">Appearance</span>
            </div>
            <div class="settings-row-right" style="flex-shrink:0;margin-left:auto;">
              <div class="theme-segmented glass-segmented" role="radiogroup" aria-label="Theme mode" id="themeGroup" style="min-height:28px;">
                <button type="button" class="theme-opt-btn active" data-theme-val="system" style="padding:2px 8px;font-size:11px;">System</button>
                <button type="button" class="theme-opt-btn" data-theme-val="light" style="padding:2px 8px;font-size:11px;">Light</button>
                <button type="button" class="theme-opt-btn" data-theme-val="dark" style="padding:2px 8px;font-size:11px;">Dark</button>
              </div>
            </div>
          </div>

          <!-- Time Format -->
          <div class="settings-row" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:8px;">
            <div class="settings-row-left" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;">
              <div class="settings-icon-box" style="flex-shrink:0;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <span class="settings-row-title" style="white-space:nowrap;">Time Format</span>
            </div>
            <div class="settings-row-right" style="flex-shrink:0;margin-left:auto;">
              <div class="theme-segmented glass-segmented" role="radiogroup" aria-label="Time format" id="timeFormatGroup" style="min-height:28px;">
                <button type="button" class="theme-opt-btn active" data-time-format="12h" style="padding:2px 8px;font-size:11px;">12h</button>
                <button type="button" class="theme-opt-btn" data-time-format="24h" style="padding:2px 8px;font-size:11px;">24h</button>
              </div>
            </div>
          </div>

          <!-- Birthday Broadcast with ON/OFF Apple Toggle Switch -->
          <div class="settings-row">
            <div class="settings-row-left">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <span class="settings-row-title">Birthday Broadcast</span>
            </div>
            <div class="settings-row-right">
              <button type="button" class="switch-btn apple-switch" id="profBdayBroadcastSwitch" role="switch" aria-checked="true" aria-label="Broadcast birthday on batch companion ticker">
                <span class="switch-knob apple-switch-knob" id="profBdayBroadcastKnob"></span>
              </button>
            </div>
          </div>
        </div>

        <!-- 2. SUPPORT Section -->
        <div class="settings-section-header">SUPPORT</div>
        <div class="settings-group-card">
          <div class="settings-row" id="linkOpenHelpModal">
            <div class="settings-row-left">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <span class="settings-row-title">Help center</span>
            </div>
            <div class="settings-row-right">
              <span class="settings-chevron">›</span>
            </div>
          </div>
          <div class="settings-row" id="linkPrivacyPolicy">
            <div class="settings-row-left">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <span class="settings-row-title">Privacy policy</span>
            </div>
            <div class="settings-row-right">
              <span class="settings-chevron">›</span>
            </div>
          </div>
          <div class="settings-row" onclick="document.getElementById('communitySection').classList.toggle('hidden')">
            <div class="settings-row-left">
              <div class="settings-icon-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FF2D55" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              </div>
              <span class="settings-row-title">Support BunkBuddy</span>
            </div>
            <div class="settings-row-right">
              <span>Donate</span>
              <span class="settings-chevron">›</span>
            </div>
          </div>
        </div>

        <!-- Collapsible Community Donation Card (preserves UPI and donor chips) -->
        <div class="settings-group-card hidden" id="communitySection" style="padding:16px;text-align:center;">
          <h3 style="margin:0 0 6px 0;font-size:14px;font-weight:700;">Support BunkBuddy</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 12px 0;">Help keep attendance calculation fast, free, and privacy-first.</p>
          <div style="display:inline-flex;padding:10px;background:#ffffff;border-radius:12px;border:1px solid var(--border);margin-bottom:8px;">
            <svg width="110" height="110" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="#ffffff" />
              <path d="M10,10 h30 v30 h-30 z M15,15 v20 h20 v-20 z M20,20 h10 v10 h-10 z" fill="#000000" />
              <path d="M60,10 h30 v30 h-30 z M65,15 v20 h20 v-20 z M70,20 h10 v10 h-10 z" fill="#000000" />
              <path d="M10,60 h30 v30 h-30 z M15,65 v20 h20 v-20 z M20,70 h10 v10 h-10 z" fill="#000000" />
              <rect x="45" y="10" width="8" height="25" fill="#000000" />
              <rect x="45" y="45" width="12" height="12" fill="#000000" />
              <rect x="62" y="45" width="28" height="8" fill="#000000" />
              <rect x="45" y="65" width="8" height="25" fill="#000000" />
              <rect x="60" y="60" width="15" height="15" fill="#000000" />
              <rect x="80" y="80" width="10" height="10" fill="#000000" />
            </svg>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-family:var(--font-mono);font-size:12px;font-weight:600;">
            <span>UPI: <strong id="upiIdText">bunkbuddy@aiims</strong></span>
            <button type="button" class="chip-btn" id="btnCopyUPI" style="padding:2px 6px;border-radius:4px;">
              <svg id="copyUpiIcon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            </button>
          </div>
        </div>

        <!-- Student Feedback Submitter Form -->
        <div class="settings-group-card" id="profileFeedbackCard" style="padding:14px;margin-top:10px;">
          <div style="font-size:13px;font-weight:600;margin-bottom:8px;color:var(--text);">Report Discrepancy or Feedback</div>
          <form id="profileFeedbackForm" style="display:flex;flex-direction:column;gap:8px;">
            <div class="glass-select-wrapper">
              <select class="glass-select" id="fbCategory" aria-label="Feedback category">
                <option value="Attendance Discrepancy (Missing Class / Mistake)">Attendance Discrepancy (Missing Class / Mistake)</option>
                <option value="Timetable / Lecture Swap Correction">Timetable / Lecture Swap Correction</option>
                <option value="Feature Request / Suggestion">Feature Request / Suggestion</option>
                <option value="App Glitch / Technical Bug">App Glitch / Technical Bug</option>
              </select>
            </div>
            <textarea id="fbDescription" rows="2" class="admin-search-input" placeholder="Explain the issue with date, subject, or class time..." style="border-radius:10px;padding:8px 10px;font-size:12px;resize:vertical;"></textarea>
            <button type="button" class="btn-primary" id="btnSubmitProfileFeedback" style="padding:7px 14px;font-size:12px;border-radius:980px;align-self:flex-end;">Submit Feedback</button>
          </form>
        </div>

        <!-- Admin Access Portal (Hidden unless role authorized) -->
        <div class="settings-group-card hidden" id="profileAdminCard" style="margin-top:10px;padding:12px;">
          <button type="button" class="btn-primary" id="btnOpenAdminPortal" style="width:100%;padding:9px 14px;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:980px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
            <span>Open Admin Console →</span>
          </button>
        </div>

        <!-- 3. Destructive Action (Pasted image 20261116001042.png) -->
        <div class="settings-delete-card" id="btnOpenDeleteModal">
          <button type="button" class="settings-delete-label">Delete account</button>
        </div>`;
    this.bindEvents();
  }

  private bindEvents(): void {
    // Companion click toggle
    const compWrap = this.container.querySelector('.companion-wrap');
    const compBubble = this.container.querySelector('#profileCompanionBubble');
    const compImg = this.container.querySelector('#profileCompanionImg');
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
    const themeBtn = this.container.querySelector('#profQuickThemeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        HapticsService.light();
        const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const next = curTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
      });
    }

    // Edit Profile Drawer Toggle
    const btnEditProfile = this.container.querySelector('#btnUploadPhoto');
    const editSection = this.container.querySelector('#editProfileSection');
    const btnCancelEdit = this.container.querySelector('#btnCancelEditProfileBottom');
    const btnSaveProfile = this.container.querySelector('#btnSaveProfileInfo');
    const nameInput = this.container.querySelector('#editProfileNameInput') as HTMLInputElement;
    const nameDisplay = this.container.querySelector('#profileNameDisplay');

    if (btnEditProfile && editSection) {
      btnEditProfile.addEventListener('click', () => {
        HapticsService.light();
        editSection.classList.toggle('hidden');
      });
    }
    if (btnCancelEdit && editSection) {
      btnCancelEdit.addEventListener('click', () => {
        HapticsService.light();
        editSection.classList.add('hidden');
      });
    }
    if (btnSaveProfile && editSection && nameInput && nameDisplay) {
      btnSaveProfile.addEventListener('click', () => {
        HapticsService.success();
        const newName = nameInput.value.trim() || 'Vipul';
        nameDisplay.textContent = newName;
        editSection.classList.add('hidden');
      });
    }

    // Photo file input
    const avatarInput = this.container.querySelector('#avatarFileInput') as HTMLInputElement;
    const btnChoosePhoto = this.container.querySelector('#btnChoosePhotoFromEdit');
    const editAvatarPreview = this.container.querySelector('#editAvatarPreview');
    const profileAvatarDisplay = this.container.querySelector('#profileAvatarDisplay');
    const avatarImg = this.container.querySelector('#profileAvatarImg') as HTMLImageElement;
    const editAvatarImg = this.container.querySelector('#editAvatarImg') as HTMLImageElement;

    const triggerUpload = () => {
      HapticsService.light();
      if (avatarInput) avatarInput.click();
    };
    if (btnChoosePhoto) btnChoosePhoto.addEventListener('click', triggerUpload);
    if (editAvatarPreview) editAvatarPreview.addEventListener('click', triggerUpload);
    if (profileAvatarDisplay) profileAvatarDisplay.addEventListener('click', triggerUpload);

    if (avatarInput) {
      avatarInput.addEventListener('change', () => {
        if (avatarInput.files && avatarInput.files[0]) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const res = e.target?.result as string;
            if (avatarImg) avatarImg.src = res;
            if (editAvatarImg) editAvatarImg.src = res;
            HapticsService.success();
          };
          reader.readAsDataURL(avatarInput.files[0]);
        }
      });
    }

    // 1. Preferences: Notifications Apple Switch
    const notifSwitch = this.container.querySelector('#profNotifToggleSwitch');
    if (notifSwitch) {
      notifSwitch.addEventListener('click', () => {
        HapticsService.light();
        const next = notifSwitch.getAttribute('aria-checked') !== 'true';
        notifSwitch.setAttribute('aria-checked', String(next));
        const badge = this.container.querySelector('#profileNotifBadge');
        if (badge) (badge as HTMLElement).style.display = next ? 'inline-block' : 'none';
      });
    }

    // 2. Preferences: Appearance Theme Segmented Control
    const themeBtns = this.container.querySelectorAll('#themeGroup .theme-opt-btn');
    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        HapticsService.light();
        themeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const theme = (btn as HTMLElement).dataset.themeVal;
        if (theme === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else if (theme) {
          document.documentElement.setAttribute('data-theme', theme);
        }
      });
    });

    // 3. Preferences: Time Format Segmented Control
    const timeBtns = this.container.querySelectorAll('#timeFormatGroup .theme-opt-btn');
    timeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        HapticsService.light();
        timeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const format = (btn as HTMLElement).dataset.timeFormat;
        const is24h = format === '24h';
        StorageService.setPreference('time_format', format);
        if (this.options?.onTimeFormatChange) {
          this.options.onTimeFormatChange(is24h);
        }
      });
    });

    // 4. Preferences: Birthday Broadcast Apple Switch
    const bdaySwitch = this.container.querySelector('#profBdayBroadcastSwitch');
    const bdayModal = document.getElementById('bdayModal');
    if (bdaySwitch) {
      bdaySwitch.addEventListener('click', () => {
        HapticsService.light();
        const next = bdaySwitch.getAttribute('aria-checked') !== 'true';
        bdaySwitch.setAttribute('aria-checked', String(next));
        StorageService.setPreference('birthday_broadcast', next);
        if (next && bdayModal) {
          setTimeout(() => bdayModal.classList.remove('hidden'), 400);
        }
      });
    }

    // 5. Preferences: Auto-Present Apple Switch
    const autoSwitch = this.container.querySelector('#profAutoPresentSwitch');
    if (autoSwitch) {
      autoSwitch.addEventListener('click', () => {
        HapticsService.light();
        const next = autoSwitch.getAttribute('aria-checked') !== 'true';
        autoSwitch.setAttribute('aria-checked', String(next));
        StorageService.setPreference('auto_present', next);
      });
    }

    // Support: Help modal trigger
    const linkHelp = this.container.querySelector('#linkOpenHelpModal');
    const helpModal = document.getElementById('helpModal');
    if (linkHelp && helpModal) {
      linkHelp.addEventListener('click', () => {
        HapticsService.light();
        helpModal.classList.remove('hidden');
      });
    }

    // Support: Admin Access Portal trigger
    const adminLink = this.container.querySelector('#adminConsoleLink') ||
      this.container.querySelector('#linkOpenAdminConsole') ||
      this.container.querySelector('.admin-portal-card');
    if (adminLink) {
      adminLink.addEventListener('click', () => {
        HapticsService.light();
        if (this.options?.onNavigateAdmin) {
          this.options.onNavigateAdmin();
        }
      });
    }

    // Support: Student Feedback Form
    const feedbackForm = this.container.querySelector('#feedbackForm');
    if (feedbackForm) {
      feedbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        HapticsService.success();
        const area = feedbackForm.querySelector('textarea');
        if (area) area.value = '';
        const submitBtn = feedbackForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.textContent = 'Feedback Sent ✓';
          setTimeout(() => {
            submitBtn.textContent = 'Submit Feedback';
          }, 2000);
        }
      });
    }

    // Destructive: Purge Local Cache Button
    const btnPurgeCache = this.container.querySelector('#btnPurgeLocalCache');
    if (btnPurgeCache) {
      btnPurgeCache.addEventListener('click', async () => {
        HapticsService.medium();
        await StorageService.clearPreferences();
        btnPurgeCache.textContent = 'Cache Purged ✓';
        setTimeout(() => {
          btnPurgeCache.textContent = 'Purge Local Cache';
        }, 2000);
      });
    }

    // Destructive: Delete Account Modal Trigger
    const btnOpenDelete = this.container.querySelector('#btnOpenDeleteModal');
    const deleteModal = document.getElementById('deleteModal');
    if (btnOpenDelete && deleteModal) {
      btnOpenDelete.addEventListener('click', () => {
        HapticsService.warning();
        deleteModal.classList.remove('hidden');
      });
    }
  }

  public destroy(): void {
    this.container.innerHTML = '';
  }
}
