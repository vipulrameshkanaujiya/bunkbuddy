/**
 * BunkBuddy 2.0 — Verify Banner & Popup Component
 * 
 * Features:
 * - Alert banner for newly uploaded attendance baselines requiring student audit
 * - Centered confirmation or dispute modal
 * - Dispute reason form with strict character length clamping & DOMPurify sanitization
 * - Connects to attendanceStore.confirmBaseline & raiseDispute
 * - Memory leak safe event cleanup
 */

import DOMPurify from 'dompurify';
import { HapticsService } from '../../services/haptics';
import { useAttendanceStore } from '../../store/attendanceStore';

export interface VerifyBannerOptions {
  onResolved?: () => void;
}

export class VerifyBanner {
  private container: HTMLElement;
  private rootElement: HTMLElement | null = null;
  private disputeFormElement: HTMLElement | null = null;
  private confirmBtnHandler: (() => void) | null = null;
  private disputeToggleHandler: (() => void) | null = null;
  private disputeSubmitHandler: (() => void) | null = null;
  private onResolved?: () => void;

  constructor(container: HTMLElement, options?: VerifyBannerOptions) {
    this.container = container;
    this.onResolved = options?.onResolved;
    this.render();
  }

  public render(): void {
    this.destroy();

    const store = useAttendanceStore.getState();
    const pendingItem = store.pendingVerifications.find((v) => v.status === 'pending');

    if (!pendingItem) {
      return; // No pending item to verify
    }

    const card = document.createElement('section');
    card.className = 'glass-card pending-verify-card';
    card.id = 'pendingVerifyCard';
    card.setAttribute('role', 'alert');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '10px';
    this.rootElement = card;

    const tagRow = document.createElement('div');
    tagRow.style.display = 'flex';
    tagRow.style.justifyContent = 'space-between';
    tagRow.style.alignItems = 'center';

    const tag = document.createElement('span');
    tag.className = 'notif-badge-pill';
    tag.style.position = 'static';
    tag.style.padding = '2px 8px';
    tag.style.fontSize = '10px';
    tag.textContent = 'ATTENTION';
    tagRow.appendChild(tag);
    card.appendChild(tagRow);

    const title = document.createElement('h3');
    title.style.fontSize = '15px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Attendance Baseline Updated';
    card.appendChild(title);

    const desc = document.createElement('p');
    desc.style.fontSize = '13px';
    desc.style.color = 'var(--muted)';
    desc.style.margin = '0';
    desc.style.lineHeight = '1.4';
    desc.textContent = `${pendingItem.subjectName} updated to ${pendingItem.newAttended}/${pendingItem.newTotal} (${(
      (pendingItem.newAttended / pendingItem.newTotal) *
      100
    ).toFixed(1)}%). Is this baseline accurate?`;
    card.appendChild(desc);

    // Primary action button pair
    const btnRow = document.createElement('div');
    btnRow.style.display = 'grid';
    btnRow.style.gridTemplateColumns = '1fr 1fr';
    btnRow.style.gap = '8px';
    btnRow.style.marginTop = '4px';

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'btn-primary';
    confirmBtn.style.minHeight = '44px';
    confirmBtn.textContent = 'Confirm Correct';
    this.confirmBtnHandler = () => {
      HapticsService.success();
      store.confirmBaseline(pendingItem.id);
      this.destroy();
      if (this.onResolved) this.onResolved();
    };
    confirmBtn.addEventListener('click', this.confirmBtnHandler);
    btnRow.appendChild(confirmBtn);

    const disputeBtn = document.createElement('button');
    disputeBtn.type = 'button';
    disputeBtn.className = 'btn-secondary';
    disputeBtn.style.minHeight = '44px';
    disputeBtn.textContent = 'Raise Dispute';
    this.disputeToggleHandler = () => {
      HapticsService.light();
      this.toggleDisputeForm();
    };
    disputeBtn.addEventListener('click', this.disputeToggleHandler);
    btnRow.appendChild(disputeBtn);
    card.appendChild(btnRow);

    // Inline Dispute Form (initially hidden)
    const disputeForm = document.createElement('div');
    disputeForm.className = 'dispute-form hidden';
    disputeForm.style.display = 'none';
    disputeForm.style.flexDirection = 'column';
    disputeForm.style.gap = '8px';
    disputeForm.style.marginTop = '8px';
    this.disputeFormElement = disputeForm;

    const textarea = document.createElement('textarea');
    textarea.placeholder = 'Explain discrepancy (e.g., attended duty on 12th Oct)...';
    textarea.maxLength = 250; // Strict character clamping
    textarea.rows = 3;
    textarea.style.width = '100%';
    textarea.style.padding = '8px 10px';
    textarea.style.borderRadius = 'var(--radius-md)';
    textarea.style.border = '1px solid var(--border-strong)';
    textarea.style.background = 'var(--card)';
    textarea.style.color = 'var(--text)';
    textarea.style.fontSize = '13px';
    textarea.style.boxSizing = 'border-box';
    disputeForm.appendChild(textarea);

    const submitDisputeBtn = document.createElement('button');
    submitDisputeBtn.type = 'button';
    submitDisputeBtn.className = 'btn-secondary';
    submitDisputeBtn.style.minHeight = '44px';
    submitDisputeBtn.style.fontWeight = '700';
    submitDisputeBtn.textContent = 'Submit Formal Dispute';

    this.disputeSubmitHandler = () => {
      const note = DOMPurify.sanitize(textarea.value).trim().slice(0, 250);
      if (!note) {
        HapticsService.warning();
        textarea.focus();
        return;
      }
      HapticsService.medium();
      store.raiseDispute(pendingItem.id, note);
      this.destroy();
      if (this.onResolved) this.onResolved();
    };
    submitDisputeBtn.addEventListener('click', this.disputeSubmitHandler);
    disputeForm.appendChild(submitDisputeBtn);
    card.appendChild(disputeForm);

    this.container.appendChild(card);
  }

  private toggleDisputeForm(): void {
    if (this.disputeFormElement) {
      const isHidden = this.disputeFormElement.style.display === 'none';
      this.disputeFormElement.style.display = isHidden ? 'flex' : 'none';
    }
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.disputeFormElement = null;
    this.confirmBtnHandler = null;
    this.disputeToggleHandler = null;
    this.disputeSubmitHandler = null;
  }
}
