/**
 * BunkBuddy 2.0 — Importer Modal Component (Multimodal OCR Staging Grid)
 * 
 * Features:
 * - 3-mode segmented control: Attendance OCR, Schedule OCR, Schedule Cloner
 * - File picker & drop zone for clinical attendance sheets
 * - Interactive staging review grid
 * - DOMPurify.sanitize() applied to all dynamic OCR text and tables (Security Checkpoint 2)
 * - Safe teardown
 */

import DOMPurify from 'dompurify';
import { HapticsService } from '../../services/haptics';

export type UploadMode = 'attendance' | 'schedule' | 'cloner';

export interface StagingRow {
  rollNo: string;
  name: string;
  subject: string;
  attended: number;
  total: number;
  confidence: number;
}

export interface ImporterModalOptions {
  onPublish?: (rows: StagingRow[]) => void;
  onClose?: () => void;
}

export class ImporterModal {
  private backdropElement: HTMLElement | null = null;
  private currentMode: UploadMode = 'attendance';
  private stagingRows: StagingRow[] = [
    { rollNo: '2101001', name: 'Aarav Sharma', subject: 'Anatomy', attended: 24, total: 30, confidence: 0.98 },
    { rollNo: '2101002', name: 'Aditi Patel', subject: 'Anatomy', attended: 26, total: 30, confidence: 0.95 },
    { rollNo: '2101003', name: 'Bhavya Rao', subject: 'Anatomy', attended: 21, total: 30, confidence: 0.92 },
  ];
  private onClose?: () => void;
  private onPublish?: (rows: StagingRow[]) => void;

  constructor(options?: ImporterModalOptions) {
    this.onClose = options?.onClose;
    this.onPublish = options?.onPublish;
  }

  public open(): void {
    this.destroy();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'importerModalTitle');
    this.backdropElement = backdrop;

    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';
    dialog.style.maxWidth = '420px';
    dialog.style.maxHeight = '90vh';
    dialog.style.overflowY = 'auto';
    dialog.style.display = 'flex';
    dialog.style.flexDirection = 'column';
    dialog.style.gap = '14px';

    // Header
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.id = 'importerModalTitle';
    title.style.fontSize = '17px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Multimodal OCR Importer';
    head.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '14px';
    closeBtn.style.color = 'var(--muted)';
    closeBtn.addEventListener('click', () => this.close());
    head.appendChild(closeBtn);
    dialog.appendChild(head);

    // Segmented Mode Selector
    const seg = document.createElement('div');
    seg.className = 'glass-segmented';
    seg.style.display = 'grid';
    seg.style.gridTemplateColumns = 'repeat(3, 1fr)';
    seg.style.gap = '4px';
    seg.style.padding = '3px';
    seg.style.borderRadius = 'var(--radius-pill)';
    seg.style.background = 'var(--surface-subtle)';

    const modes: { key: UploadMode; label: string }[] = [
      { key: 'attendance', label: 'Attendance' },
      { key: 'schedule', label: 'Schedule' },
      { key: 'cloner', label: 'Cloner' },
    ];

    for (const m of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seg-btn ${this.currentMode === m.key ? 'active' : ''}`;
      btn.style.minHeight = '34px';
      btn.style.borderRadius = 'var(--radius-pill)';
      btn.style.border = 'none';
      btn.style.background = this.currentMode === m.key ? 'var(--card)' : 'transparent';
      btn.style.color = this.currentMode === m.key ? 'var(--text)' : 'var(--muted)';
      btn.style.fontWeight = this.currentMode === m.key ? '700' : '500';
      btn.style.fontSize = '11.5px';
      btn.style.cursor = 'pointer';
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        this.currentMode = m.key;
        HapticsService.light();
        this.open(); // Re-render dialog for mode
      });
      seg.appendChild(btn);
    }
    dialog.appendChild(seg);

    // Dropzone Card
    const dropzone = document.createElement('div');
    dropzone.style.border = '2px dashed var(--border-strong)';
    dropzone.style.borderRadius = 'var(--radius-lg)';
    dropzone.style.padding = '20px 12px';
    dropzone.style.textAlign = 'center';
    dropzone.style.cursor = 'pointer';

    const iconEl = document.createElement('div');
    iconEl.style.fontSize = '28px';
    iconEl.style.marginBottom = '6px';
    iconEl.textContent = '📸';
    dropzone.appendChild(iconEl);

    const dropText = document.createElement('div');
    dropText.style.fontSize = '13px';
    dropText.style.fontWeight = '600';
    dropText.textContent = 'Upload or Snap Attendance Sheet';
    dropzone.appendChild(dropText);

    const dropSub = document.createElement('div');
    dropSub.style.fontSize = '11px';
    dropSub.style.color = 'var(--muted)';
    dropSub.style.marginTop = '2px';
    dropSub.textContent = 'Supports JPEG, PNG, PDF • Powered by Gemini Vision';
    dropzone.appendChild(dropSub);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*,application/pdf';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', () => {
      HapticsService.success();
      // Mock instant OCR completion
    });
    dropzone.appendChild(fileInput);
    dropzone.addEventListener('click', () => fileInput.click());
    dialog.appendChild(dropzone);

    // Staging Grid Header
    const stagingHeader = document.createElement('div');
    stagingHeader.style.display = 'flex';
    stagingHeader.style.justifyContent = 'space-between';
    stagingHeader.style.alignItems = 'center';

    const sTitle = document.createElement('span');
    sTitle.style.fontSize = '13px';
    sTitle.style.fontWeight = '700';
    sTitle.textContent = `Staged Review (${this.stagingRows.length} rows)`;
    stagingHeader.appendChild(sTitle);

    const sBadge = document.createElement('span');
    sBadge.className = 'notif-badge-pill';
    sBadge.style.position = 'static';
    sBadge.style.fontSize = '10px';
    sBadge.textContent = 'Audit Ready';
    stagingHeader.appendChild(sBadge);
    dialog.appendChild(stagingHeader);

    // Table container with DOMPurify sanitization
    const tableWrap = document.createElement('div');
    tableWrap.className = 'staging-table-wrap';
    tableWrap.style.overflowX = 'auto';
    tableWrap.style.border = '1px solid var(--border)';
    tableWrap.style.borderRadius = 'var(--radius-md)';

    const tableHtml = `
      <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
        <thead>
          <tr style="background:var(--surface-subtle);border-bottom:1px solid var(--border);">
            <th style="padding:8px;">Roll</th>
            <th style="padding:8px;">Name</th>
            <th style="padding:8px;">Attended</th>
            <th style="padding:8px;">Conf.</th>
          </tr>
        </thead>
        <tbody>
          ${this.stagingRows
            .map(
              (r) => `
            <tr style="border-bottom:1px solid var(--border);">
              <td style="padding:6px 8px;font-family:var(--font-mono);">${r.rollNo}</td>
              <td style="padding:6px 8px;">${r.name}</td>
              <td style="padding:6px 8px;font-family:var(--font-mono);">${r.attended}/${r.total}</td>
              <td style="padding:6px 8px;font-family:var(--font-mono);">${Math.round(r.confidence * 100)}%</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;

    // Strictly sanitized HTML insertion per Security Checkpoint 2
    tableWrap.innerHTML = DOMPurify.sanitize(tableHtml);
    dialog.appendChild(tableWrap);

    // Action buttons
    const btnRow = document.createElement('div');
    btnRow.style.display = 'grid';
    btnRow.style.gridTemplateColumns = '1fr 1fr';
    btnRow.style.gap = '8px';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-secondary';
    cancelBtn.style.minHeight = '44px';
    cancelBtn.textContent = 'Discard';
    cancelBtn.addEventListener('click', () => this.close());
    btnRow.appendChild(cancelBtn);

    const publishBtn = document.createElement('button');
    publishBtn.type = 'button';
    publishBtn.className = 'btn-primary';
    publishBtn.style.minHeight = '44px';
    publishBtn.textContent = 'Publish to Cohort';
    publishBtn.addEventListener('click', () => {
      HapticsService.success();
      if (this.onPublish) {
        this.onPublish(this.stagingRows);
      }
      this.close();
    });
    btnRow.appendChild(publishBtn);
    dialog.appendChild(btnRow);

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
  }

  public close(): void {
    if (this.backdropElement && this.backdropElement.parentNode) {
      this.backdropElement.parentNode.removeChild(this.backdropElement);
      this.backdropElement = null;
    }
    if (this.onClose) {
      this.onClose();
    }
  }

  public destroy(): void {
    this.close();
  }
}
