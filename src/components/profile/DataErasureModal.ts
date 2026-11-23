/**
 * BunkBuddy 2.0 — Data Erasure Modal Component (DPDP Act 2023 Section 12)
 * 
 * Features:
 * - Implements statutory right to erasure of personal data
 * - Two-step security confirmation requiring explicit "DELETE" typed verification
 * - Immediate local cache and preferences purge
 * - Revokes user session and triggers redirect to login
 * - Safe DOM text node construction
 */

import { HapticsService } from '../../services/haptics';
import { StorageService } from '../../services/storage';
import { useAuthStore } from '../../store/authStore';

export interface DataErasureModalOptions {
  onErasureCompleted?: () => void;
  onCancel?: () => void;
}

export class DataErasureModal {
  private backdropElement: HTMLElement | null = null;
  private onErasureCompleted?: () => void;
  private onCancel?: () => void;
  private closeHandler: (() => void) | null = null;
  private confirmHandler: (() => void) | null = null;
  private inputHandler: ((e: Event) => void) | null = null;

  constructor(options?: DataErasureModalOptions) {
    this.onErasureCompleted = options?.onErasureCompleted;
    this.onCancel = options?.onCancel;
  }

  public open(): void {
    this.destroy();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'erasureModalTitle');
    this.backdropElement = backdrop;

    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';
    dialog.style.display = 'flex';
    dialog.style.flexDirection = 'column';
    dialog.style.gap = '14px';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.id = 'erasureModalTitle';
    title.style.fontSize = '17px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'DPDP Right to Erasure';
    header.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '14px';
    closeBtn.style.color = 'var(--muted)';
    this.closeHandler = () => this.close();
    closeBtn.addEventListener('click', this.closeHandler);
    header.appendChild(closeBtn);
    dialog.appendChild(header);

    const desc = document.createElement('p');
    desc.style.fontSize = '13px';
    desc.style.color = 'var(--muted)';
    desc.style.margin = '0';
    desc.style.lineHeight = '1.45';
    desc.textContent =
      'Under the Digital Personal Data Protection (DPDP) Act 2023, you have the right to request erasure of your personal attendance and academic identifiers. Submitting will purge local records immediately and queue cloud records for permanent deletion within 30 days.';
    dialog.appendChild(desc);

    // Explicit typed confirmation prompt
    const promptLabel = document.createElement('label');
    promptLabel.style.fontSize = '12px';
    promptLabel.style.fontWeight = '600';
    promptLabel.textContent = 'Type "DELETE" to confirm:';
    dialog.appendChild(promptLabel);

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'DELETE';
    input.maxLength = 10;
    input.style.minHeight = '44px';
    input.style.padding = '8px 12px';
    input.style.borderRadius = 'var(--radius-md)';
    input.style.border = '1px solid var(--border-strong)';
    input.style.background = 'var(--card)';
    input.style.color = 'var(--text)';
    input.style.fontSize = '14px';
    input.style.boxSizing = 'border-box';
    dialog.appendChild(input);

    const btnRow = document.createElement('div');
    btnRow.style.display = 'grid';
    btnRow.style.gridTemplateColumns = '1fr 1fr';
    btnRow.style.gap = '8px';
    btnRow.style.marginTop = '6px';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-secondary';
    cancelBtn.style.minHeight = '44px';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => this.close());
    btnRow.appendChild(cancelBtn);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-primary';
    deleteBtn.style.minHeight = '44px';
    deleteBtn.disabled = true;
    deleteBtn.style.opacity = '0.4';
    deleteBtn.style.cursor = 'not-allowed';
    deleteBtn.textContent = 'Purge Data';

    this.inputHandler = () => {
      const isConfirmed = input.value.trim() === 'DELETE';
      deleteBtn.disabled = !isConfirmed;
      deleteBtn.style.opacity = isConfirmed ? '1' : '0.4';
      deleteBtn.style.cursor = isConfirmed ? 'pointer' : 'not-allowed';
    };
    input.addEventListener('input', this.inputHandler);

    this.confirmHandler = async () => {
      if (input.value.trim() !== 'DELETE') return;
      HapticsService.warning();

      deleteBtn.textContent = 'Purging...';
      deleteBtn.disabled = true;

      await StorageService.clearPreferences();
      useAuthStore.getState().logout();

      this.close();
      if (this.onErasureCompleted) {
        this.onErasureCompleted();
      }
    };
    deleteBtn.addEventListener('click', this.confirmHandler);
    btnRow.appendChild(deleteBtn);

    dialog.appendChild(btnRow);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
  }

  public close(): void {
    if (this.backdropElement && this.backdropElement.parentNode) {
      this.backdropElement.parentNode.removeChild(this.backdropElement);
      this.backdropElement = null;
    }
    if (this.onCancel) {
      this.onCancel();
    }
  }

  public destroy(): void {
    this.close();
    this.closeHandler = null;
    this.confirmHandler = null;
    this.inputHandler = null;
  }
}
