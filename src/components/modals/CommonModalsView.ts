

import { HapticsService } from '../../services/haptics';
import { UpdateCheckResult } from '../../services/app-updater';

export class CommonModalsView {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public render(): void {
    const wrapper = document.createElement('div');
    wrapper.id = 'commonModalsWrapper';
    wrapper.innerHTML = `
<!-- Modal: deleteModal -->
<div class="modal-backdrop hidden" id="deleteModal" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle">
        <div class="modal-card">
          <button type="button" class="modal-close" id="deleteModalClose" aria-label="Close">✕</button>
          <h2 class="modal-title" id="deleteModalTitle" style="color: var(--red);">Request Data Deletion</h2>
          <p class="modal-desc">
            Under the Digital Personal Data Protection (DPDP) Act 2023, you have the right to erase your account and personal attendance records.
            <br/><br/>
            Upon submitting this request, your attendance logs and user preferences will be queued and permanently purged within 30 days.
          </p>
          <div class="modal-actions">
            <button type="button" class="btn-submit-dispute btn-delete-animated" id="deleteConfirmBtn" style="display:flex;align-items:center;justify-content:center;gap:8px;">
              <svg class="trash-can-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path class="trash-lid" d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <path class="trash-body" d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                <line x1="10" y1="11" x2="10" y2="17"/>
                <line x1="14" y1="11" x2="14" y2="17"/>
              </svg>
              Confirm Deletion Request
            </button>
            <button type="button" class="btn-dispute" id="deleteCancelBtn">Cancel</button>
          </div>
        </div>
      </div>

<!-- Modal: eligiConceptModal -->
<div class="modal-backdrop hidden" id="eligiConceptModal" role="dialog" aria-modal="true" aria-labelledby="eligiConceptTitle">
        <div class="modal-card" style="max-height:85vh;overflow-y:auto;text-align:left;padding:22px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <div>
              <h2 class="modal-title" id="eligiConceptTitle" style="font-size:18px;margin:0;font-weight:700;letter-spacing:-0.3px;">Target 76% Safety Target</h2>
              <p style="font-size:12px;color:var(--muted);margin:2px 0 0 0;">NMC Attendance Cushion</p>
            </div>
            <button type="button" class="modal-close" id="eligiConceptModalClose" aria-label="Close">✕</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <!-- Apple Inset Group 1: Buffer Principle -->
            <div style="background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-lg);padding:12px 14px;">
              <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:3px;">75% Statutory + 1% Safety Buffer</div>
              <p style="margin:0;font-size:12px;color:var(--muted);line-height:1.45;">
                Targeting exactly 75.0% leaves zero tolerance for clerical discrepancies or unexpected lecture cancellations. 76% provides a reliable 1-class safety margin before exam debarment.
              </p>
            </div>

            <!-- Apple Inset Group 2: Status Meaning -->
            <div style="background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-lg);padding:10px 14px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;align-items:flex-start;gap:10px;">
                <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#34C759;margin-top:5px;flex-shrink:0;"></span>
                <div>
                  <div style="font-size:12px;font-weight:600;color:var(--text);">Can Skip (≥ 76%)</div>
                  <div style="font-size:11.5px;color:var(--muted);line-height:1.35;">Lectures you can safely miss while remaining eligible.</div>
                </div>
              </div>
              <div style="height:1px;background:var(--border);"></div>
              <div style="display:flex;align-items:flex-start;gap:10px;">
                <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--red);margin-top:5px;flex-shrink:0;"></span>
                <div>
                  <div style="font-size:12px;font-weight:600;color:var(--text);">Must Attend (&lt; 76%)</div>
                  <div style="font-size:11.5px;color:var(--muted);line-height:1.35;">Consecutive lectures needed to recover safe standing.</div>
                </div>
              </div>
            </div>

            <!-- Apple Inset Note: Theory vs Practical -->
            <div style="padding:4px 4px 0;font-size:11px;color:var(--muted);line-height:1.4;">
              NMC evaluates Theory (75%) and Practical (80%) independently. Practical attendance cannot offset theory.
            </div>

            <div style="margin-top:8px;">
              <button type="button" class="btn-primary btn-pop" id="btnEligiConceptOk" style="width:100%;padding:11px;font-weight:600;font-size:13px;border-radius:980px;">
                Got It
              </button>
            </div>
          </div>
        </div>
      </div>

<!-- Modal: notifModal -->
<div class="modal-backdrop hidden" id="notifModal" role="dialog" aria-modal="true" aria-labelledby="notifModalTitle">
        <div class="modal-card ruixen-notif-container" id="notifContainerCard">

          <!-- Clean Minimalist Header (No decorative avatar box) -->
          <div class="notif-header-bar">
            <div>
              <h2 class="notif-modal-title" id="notifModalTitle">Notifications</h2>
              <div class="notif-modal-sub"><span id="notifModalCountBadge">4 unread</span> updates</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="chip-btn notif-read-all-btn" id="btnMarkAllNotifsRead" title="Mark all notifications as read">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                <span>Read all</span>
              </button>
              <button type="button" class="notif-close-btn" id="notifModalClose" aria-label="Close">✕</button>
            </div>
          </div>

          <!-- Quick Filters: Clean Glass Segmented Control -->
          <div style="padding:10px 16px 8px;">
            <div class="theme-segmented glass-segmented notif-filter-segmented" role="tablist" aria-label="Notification Filters">
              <button type="button" class="theme-opt-btn active notif-filter-btn" data-notif-filter="all">All</button>
              <button type="button" class="theme-opt-btn notif-filter-btn" data-notif-filter="admin">Academic</button>
              <button type="button" class="theme-opt-btn notif-filter-btn" data-notif-filter="wish">Wishes</button>
              <button type="button" class="theme-opt-btn notif-filter-btn" data-notif-filter="unread">Unread</button>
            </div>
          </div>

          <!-- Notifications Cards List Container -->
          <div id="notifListContainer" class="notif-cards-scroll">

            <!-- Item 1: Admin Reschedule (Unread) - Clean minimal card, no icon box -->
            <div class="notif-item unread ruixen-notif-card" data-notif-type="admin">
              <div style="width:100%;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                  <span class="ruixen-badge ruixen-badge-blue">Batch Admin</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span class="notif-card-time">10m ago</span>
                    <span class="ruixen-unread-dot"></span>
                  </div>
                </div>
                <div class="notif-title">Physiology Theory Rescheduled</div>
                <p class="notif-body">
                  Dr. P. Sharma: Tomorrow 8:00 AM theory rescheduled to Saturday. Report to Dissection Hall A for Anatomy.
                </p>
                <div style="margin-top:8px;">
                  <button type="button" class="chip-btn notif-action-btn" onclick="switchTab('schedule');closeNotifModal();">View in Schedule →</button>
                </div>
              </div>
            </div>

            <div class="notif-item ruixen-notif-card" data-notif-type="admin">
              <div style="width:100%;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                  <span class="ruixen-badge ruixen-badge-green">Academic Section</span>
                  <span class="notif-card-time">Yesterday</span>
                </div>
                <div class="notif-title">October Attendance Reconciled</div>
                <p class="notif-body">
                  Official attendance baseline for October 2026 published. Your cumulative profile stands safely above the 76% threshold.
                </p>
              </div>
            </div>

            <!-- Empty State Illustration -->
            <div id="notifEmptyState" class="hidden" style="text-align:center;padding:32px 16px;">
              <div style="font-size:13.5px;font-weight:600;color:var(--text);">All caught up!</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">No unread notifications for this category.</div>
            </div>

          </div>

          <!-- Clean Minimalist Footer -->
          <div class="notif-footer-bar">
            <button type="button" class="btn-clear-notifs" id="btnClearAllNotifs">Clear all</button>
            <button type="button" class="notif-done-btn" id="btnNotifModalDone">Done</button>
          </div>
        </div>
      </div>

<!-- Modal: helpModal -->
<div class="modal-backdrop hidden" id="helpModal" role="dialog" aria-modal="true" aria-labelledby="helpModalTitle">
        <div class="modal-card" style="max-height:85vh;overflow-y:auto;text-align:left;padding:22px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <div>
              <h2 class="modal-title" id="helpModalTitle" style="font-size:18px;margin:0;font-weight:700;letter-spacing:-0.3px;">Help & Support</h2>
              <p style="font-size:12px;color:var(--muted);margin:2px 0 0 0;">AIIMS Patna MBBS Companion</p>
            </div>
            <button type="button" class="modal-close" id="helpModalClose" aria-label="Close">✕</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            <!-- Apple Inset Group 1: Overview Features -->
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--muted);margin-bottom:6px;padding-left:2px;">Overview</div>
              <div style="background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-lg);padding:10px 14px;display:flex;flex-direction:column;gap:9px;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                  <span style="font-weight:600;color:var(--text);">Target Margin</span>
                  <span style="color:var(--muted);">Target 76% Active (75% NMC + 1% Buffer)</span>
                </div>
                <div style="height:1px;background:var(--border);"></div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                  <span style="font-weight:600;color:var(--text);">Curriculum</span>
                  <span style="color:var(--muted);">Theory, Practical & Clinical Postings</span>
                </div>
                <div style="height:1px;background:var(--border);"></div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                  <span style="font-weight:600;color:var(--text);">Simulator</span>
                  <span style="color:var(--muted);">Vacation & Quick Bunk Planning</span>
                </div>
                <div style="height:1px;background:var(--border);"></div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                  <span style="font-weight:600;color:var(--text);">Privacy</span>
                  <span style="color:var(--muted);">100% Offline • DPDP 2023 Compliant</span>
                </div>
              </div>
            </div>

            <!-- Apple Inset Group 2: Quick Answers -->
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--muted);margin-bottom:6px;padding-left:2px;">Quick Answers</div>
              <div style="background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-lg);padding:10px 14px;display:flex;flex-direction:column;gap:10px;">
                <div>
                  <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px;">How is skip count calculated?</div>
                  <div style="font-size:11.5px;color:var(--muted);line-height:1.4;">Projected from upcoming batch classes and the active AIIMS Patna term calendar.</div>
                </div>
                <div style="height:1px;background:var(--border);"></div>
                <div>
                  <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px;">Can practical hours cover theory?</div>
                  <div style="font-size:11.5px;color:var(--muted);line-height:1.4;">No. NMC evaluates Theory (75%) and Practical (80%) independently.</div>
                </div>
              </div>
            </div>

            <!-- Apple Footer Link -->
            <div style="background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-lg);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:12px;font-weight:600;color:var(--text);">Open Source Project</span>
              <a href="https://github.com/aiims-patna/bunkbuddy" target="_blank" rel="noopener" style="color:#0071E3;font-size:12px;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:3px;">
                GitHub ↗
              </a>
            </div>

            <div style="margin-top:4px;">
              <button type="button" class="btn-primary btn-pop" id="btnHelpModalDone" style="width:100%;padding:11px;font-weight:600;font-size:13px;border-radius:980px;" onclick="document.getElementById('helpModal').classList.add('hidden');">
                Done
              </button>
            </div>
          </div>
        </div>
      </div>

<!-- Modal: bdayModal -->
<div class="modal-backdrop hidden" id="bdayModal" role="dialog" aria-modal="true" aria-labelledby="bdayModalTitle">
      <div class="modal-card" id="bdayModalCard" style="transition:transform 0.25s ease, opacity 0.25s ease;max-width:320px;text-align:center;">
        <button type="button" class="modal-close" id="bdayModalClose" aria-label="Close">✕</button>
        <h2 class="modal-title" id="bdayModalTitle" style="font-size:17px;font-weight:700;margin-bottom:8px;">Today is someone's Birthday</h2>
        <p class="modal-desc" style="font-size:13px;color:var(--muted);margin-bottom:16px;">
          Wish them in class today. You can swipe left to dismiss.
        </p>
        <div class="modal-actions" style="display:flex;gap:8px;">
          <button type="button" class="btn-confirm" id="btnBdayWish" style="flex:1;">Wish</button>
          <button type="button" class="btn-dispute" id="btnBdayDismiss" style="flex:1;">Dismiss</button>
        </div>
      </div>
    </div>

<!-- Modal: verifyModal -->
<div class="modal-backdrop hidden" id="verifyModal" role="dialog" aria-modal="true" aria-labelledby="verifyTitle">
      <div class="modal-card">
        <button type="button" class="modal-close" id="verifyClose" aria-label="Close">✕</button>
        <h2 class="modal-title" id="verifyTitle">Attendance updated</h2>
        <p class="modal-desc">Anatomy Theory updated to 24/30 (80%). Is this right?</p>
        <div class="modal-actions">
          <button type="button" class="btn-confirm" id="verifyConfirm">Confirm</button>
          <button type="button" class="btn-dispute" id="verifyDisputeBtn">Dispute</button>
          <form class="dispute-form hidden" id="disputeForm">
            <label for="issueInput" style="font-size:14px;font-weight:500;">What looks wrong?</label>
            <textarea id="issueInput" required placeholder="e.g. Anatomy theory count should be 25, not 24"></textarea>
            <button type="submit" class="btn-submit-dispute">Submit dispute</button>
          </form>
        </div>
      </div>
    </div>

<!-- Modal: updateModal -->
<div class="modal-backdrop hidden" id="updateModal" role="dialog" aria-modal="true" aria-labelledby="updateModalTitle">
  <div class="modal-card" style="max-width:400px;">
    <div style="text-align:center;padding:24px 20px 16px;">
      <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#0071E3,#0051D5);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </div>
      <h2 class="modal-title" id="updateModalTitle" style="font-size:20px;margin:0 0 8px;">Update Available</h2>
      <p class="modal-desc" id="updateModalDesc" style="font-size:14px;color:var(--muted);margin:0 0 16px;">Version <strong id="updateNewVersion"></strong> is ready.</p>
      <div id="updateReleaseNotes" style="font-size:12px;color:var(--text);text-align:left;background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius);padding:12px;max-height:160px;overflow-y:auto;margin-bottom:16px;white-space:pre-wrap;"></div>
    </div>
    <div class="modal-actions" style="display:flex;gap:8px;justify-content:center;">
      <button type="button" class="btn-primary" id="updateDownloadBtn" style="flex:1;min-width:120px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:6px;vertical-align:middle;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Download APK
      </button>
      <button type="button" class="btn-secondary" id="updateLaterBtn" style="flex:1;min-width:120px;">Later</button>
    </div>
    <button type="button" class="modal-close" id="updateModalClose" aria-label="Close" style="position:absolute;top:12px;right:12px;">✕</button>
  </div>
</div>

<!-- Modal: undoToast -->
<div class="glass-toast toast hidden" id="undoToast" role="status" aria-live="polite">
      <div class="glass-toast-content">
        <span class="glass-toast-dot" aria-hidden="true"></span>
        <span id="undoMsg" class="glass-toast-msg">Marked all present</span>
      </div>
      <button type="button" class="glass-toast-action toast-undo" id="undoBtn">Undo</button>
    </div>
`;
    this.container.appendChild(wrapper);
    this.bindEvents();
  }

  private bindEvents(): void {

    const notifModal = document.getElementById('notifModal');
    const notifClose = document.getElementById('notifClose');
    const notifMarkAll = document.getElementById('notifMarkAll');
    const openNotifModal = () => {
      HapticsService.light();
      if (notifModal) notifModal.classList.remove('hidden');
    };

    ['notifBtn', 'schedNotifBtn', 'attNotifBtn', 'simNotifBtn', 'profNotifBtn'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', openNotifModal);
    });

    if (notifClose && notifModal) {
      notifClose.addEventListener('click', () => {
        notifModal.classList.add('hidden');
      });
    }

    if (notifMarkAll) {
      notifMarkAll.addEventListener('click', () => {
        HapticsService.success();
        this.container.querySelectorAll('.notif-dot').forEach((d) => (d as HTMLElement).style.display = 'none');
        ['headerNotifBadge', 'schedNotifBadge', 'attNotifBadge', 'simNotifBadge', 'profHeaderNotifBadge', 'profileNotifBadge'].forEach((id) => {
          const badge = document.getElementById(id);
          if (badge) badge.style.display = 'none';
        });
        notifMarkAll.textContent = 'All read ✓';
      });
    }

    const bdayModal = document.getElementById('bdayModal');
    const bdayClose = document.getElementById('bdayClose');
    if (bdayClose && bdayModal) {
      bdayClose.addEventListener('click', () => {
        bdayModal.classList.add('hidden');
      });
    }

    const helpModal = document.getElementById('helpModal');
    const helpClose = document.getElementById('helpClose');
    if (helpClose && helpModal) {
      helpClose.addEventListener('click', () => {
        helpModal.classList.add('hidden');
      });
    }

    const verifyModal = document.getElementById('verifyModal');
    const verifyClose = document.getElementById('verifyClose');
    const verifyConfirm = document.getElementById('verifyConfirm');
    const verifyDisputeBtn = document.getElementById('verifyDisputeBtn');
    const disputeForm = document.getElementById('disputeForm');

    if (verifyClose && verifyModal) {
      verifyClose.addEventListener('click', () => {
        verifyModal.classList.add('hidden');
      });
    }
    if (verifyConfirm && verifyModal) {
      verifyConfirm.addEventListener('click', () => {
        HapticsService.success();
        verifyModal.classList.add('hidden');
        const badge = document.getElementById('attBadge');
        if (badge) badge.classList.add('hidden');
        this.showToast('Attendance baseline updated to 82.4% (+2 classes) ✓');
      });
    }
    if (verifyDisputeBtn && disputeForm) {
      verifyDisputeBtn.addEventListener('click', () => {
        HapticsService.light();
        verifyDisputeBtn.classList.add('hidden');
        disputeForm.classList.remove('hidden');
      });
    }

    const eligiConceptModal = document.getElementById('eligiConceptModal');
    const eligiConceptModalClose = document.getElementById('eligiConceptModalClose');
    const btnEligiConceptOk = document.getElementById('btnEligiConceptOk');

    const closeEligiModal = () => {
      if (eligiConceptModal) eligiConceptModal.classList.add('hidden');
    };
    if (eligiConceptModalClose) eligiConceptModalClose.addEventListener('click', closeEligiModal);
    if (btnEligiConceptOk) btnEligiConceptOk.addEventListener('click', closeEligiModal);

    const deleteModal = document.getElementById('deleteModal');
    const deleteModalClose = document.getElementById('deleteModalClose');
    const deleteCancelBtn = document.getElementById('deleteCancelBtn');
    const deleteConfirmBtn = document.getElementById('deleteConfirmBtn');

    const closeDelete = () => {
      if (deleteModal) deleteModal.classList.add('hidden');
    };
    if (deleteModalClose) deleteModalClose.addEventListener('click', closeDelete);
    if (deleteCancelBtn) deleteCancelBtn.addEventListener('click', closeDelete);
    if (deleteConfirmBtn && deleteModal) {
      deleteConfirmBtn.addEventListener('click', () => {
        HapticsService.warning();
        const lid = deleteConfirmBtn.querySelector('.trash-lid') as HTMLElement;
        if (lid) lid.style.transform = 'rotate(-55deg) translate(-3px, -5px)';
        deleteConfirmBtn.style.opacity = '0.7';

        setTimeout(() => {
          closeDelete();
          if (lid) lid.style.transform = '';
          deleteConfirmBtn.style.opacity = '1';
          this.showToast('Data deletion request submitted. DPDP purge in 30 days.');
        }, 350);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        [notifModal, bdayModal, helpModal, verifyModal, eligiConceptModal, deleteModal].forEach((m) => {
          if (m && !m.classList.contains('hidden')) m.classList.add('hidden');
        });
      }
    });

    // Update Modal Event Bindings
    const updateModal = document.getElementById('updateModal');
    const updateClose = document.getElementById('updateModalClose');
    const updateLaterBtn = document.getElementById('updateLaterBtn');

    const closeUpdateModal = () => {
      if (updateModal) updateModal.classList.add('hidden');
    };

    if (updateClose) updateClose.addEventListener('click', closeUpdateModal);
    if (updateLaterBtn) updateLaterBtn.addEventListener('click', closeUpdateModal);

    // Escape key also closes update modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && updateModal && !updateModal.classList.contains('hidden')) {
        closeUpdateModal();
      }
    });
  }

  public showToast(message: string): void {
    const toast = document.getElementById('undoToast');
    const msg = document.getElementById('undoMsg');
    if (!toast || !msg) return;

    msg.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }

  public showUpdateModal(result: UpdateCheckResult): void {
    const modal = document.getElementById('updateModal');
    const versionEl = document.getElementById('updateNewVersion');
    const notesEl = document.getElementById('updateReleaseNotes');
    const downloadBtn = document.getElementById('updateDownloadBtn');
    if (!modal || !versionEl || !notesEl || !downloadBtn) return;

    versionEl.textContent = result.latestVersion;
    notesEl.textContent = result.releaseNotes || 'Bug fixes and improvements.';

    // Store download URL and handle click
    const downloadUrl = result.downloadUrl;
    downloadBtn.onclick = () => {
      HapticsService.success();
      modal.classList.add('hidden');
      if (typeof (window as any).bunkbuddyUpdater?.openExternalUrl === 'function') {
        (window as any).bunkbuddyUpdater.openExternalUrl(downloadUrl);
      }
    };

    modal.classList.remove('hidden');
  }

  public destroy(): void {
    const wrapper = document.getElementById('commonModalsWrapper');
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
}
