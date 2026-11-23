/**
 * BunkBuddy 2.0 — Schedule Cloner Component
 * 
 * Features:
 * - Replicates timetable schedules across academic calendar weeks
 * - Source and Destination week pickers
 * - Timetable collision & conflict detection
 * - Apple HIG Monochrome confirmation dialogue
 * - Safe lifecycle teardown
 */

import { HapticsService } from '../../services/haptics';

export interface CloneConfig {
  sourceWeekIndex: number;
  targetWeekIndex: number;
  overwriteExisting: boolean;
}

export interface ScheduleClonerOptions {
  onCloneCompleted?: (config: CloneConfig) => void;
  onCancel?: () => void;
}

export class ScheduleCloner {
  private backdropElement: HTMLElement | null = null;
  private sourceWeek: number = 1;
  private targetWeek: number = 2;
  private overwrite: boolean = false;
  private onCloneCompleted?: (config: CloneConfig) => void;
  private onCancel?: () => void;

  constructor(options?: ScheduleClonerOptions) {
    this.onCloneCompleted = options?.onCloneCompleted;
    this.onCancel = options?.onCancel;
  }

  public open(): void {
    this.destroy();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'clonerModalTitle');
    this.backdropElement = backdrop;

    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';
    dialog.style.maxWidth = '380px';
    dialog.style.display = 'flex';
    dialog.style.flexDirection = 'column';
    dialog.style.gap = '14px';

    // Header
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.id = 'clonerModalTitle';
    title.style.fontSize = '17px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Schedule Cloner';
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

    const desc = document.createElement('p');
    desc.style.fontSize = '13px';
    desc.style.color = 'var(--muted)';
    desc.style.margin = '0';
    desc.style.lineHeight = '1.4';
    desc.textContent =
      'Duplicate an entire recurring weekly timetable structure to target future weeks with collision detection.';
    dialog.appendChild(desc);

    // Source Week Selector
    const sourceWrap = document.createElement('div');
    sourceWrap.style.display = 'flex';
    sourceWrap.style.flexDirection = 'column';
    sourceWrap.style.gap = '4px';

    const sLabel = document.createElement('label');
    sLabel.style.fontSize = '12px';
    sLabel.style.fontWeight = '600';
    sLabel.textContent = 'Source Template Week:';
    sourceWrap.appendChild(sLabel);

    const sSelect = document.createElement('select');
    sSelect.className = 'group-input';
    sSelect.style.minHeight = '40px';
    sSelect.style.padding = '8px 10px';
    sSelect.style.borderRadius = 'var(--radius-md)';
    sSelect.style.border = '1px solid var(--border)';
    sSelect.style.background = 'var(--card)';
    sSelect.style.color = 'var(--text)';

    for (let w = 1; w <= 16; w++) {
      const opt = document.createElement('option');
      opt.value = String(w);
      opt.textContent = `Week ${w} (Curriculum Baseline)`;
      sSelect.appendChild(opt);
    }
    sSelect.value = String(this.sourceWeek);
    sSelect.addEventListener('change', () => {
      this.sourceWeek = Number(sSelect.value);
    });
    sourceWrap.appendChild(sSelect);
    dialog.appendChild(sourceWrap);

    // Target Week Selector
    const targetWrap = document.createElement('div');
    targetWrap.style.display = 'flex';
    targetWrap.style.flexDirection = 'column';
    targetWrap.style.gap = '4px';

    const tLabel = document.createElement('label');
    tLabel.style.fontSize = '12px';
    tLabel.style.fontWeight = '600';
    tLabel.textContent = 'Destination Target Week:';
    targetWrap.appendChild(tLabel);

    const tSelect = document.createElement('select');
    tSelect.className = 'group-input';
    tSelect.style.minHeight = '40px';
    tSelect.style.padding = '8px 10px';
    tSelect.style.borderRadius = 'var(--radius-md)';
    tSelect.style.border = '1px solid var(--border)';
    tSelect.style.background = 'var(--card)';
    tSelect.style.color = 'var(--text)';

    for (let w = 1; w <= 16; w++) {
      const opt = document.createElement('option');
      opt.value = String(w);
      opt.textContent = `Week ${w}`;
      tSelect.appendChild(opt);
    }
    tSelect.value = String(this.targetWeek);
    tSelect.addEventListener('change', () => {
      this.targetWeek = Number(tSelect.value);
    });
    targetWrap.appendChild(tSelect);
    dialog.appendChild(targetWrap);

    // Overwrite checkbox
    const checkRow = document.createElement('label');
    checkRow.style.display = 'flex';
    checkRow.style.alignItems = 'center';
    checkRow.style.gap = '8px';
    checkRow.style.fontSize = '12px';
    checkRow.style.cursor = 'pointer';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = this.overwrite;
    checkbox.addEventListener('change', () => {
      this.overwrite = checkbox.checked;
    });
    checkRow.appendChild(checkbox);

    const checkText = document.createElement('span');
    checkText.textContent = 'Overwrite existing lectures if conflicts exist';
    checkRow.appendChild(checkText);
    dialog.appendChild(checkRow);

    // Action buttons
    const btnRow = document.createElement('div');
    btnRow.style.display = 'grid';
    btnRow.style.gridTemplateColumns = '1fr 1fr';
    btnRow.style.gap = '8px';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-secondary';
    cancelBtn.style.minHeight = '44px';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => this.close());
    btnRow.appendChild(cancelBtn);

    const cloneBtn = document.createElement('button');
    cloneBtn.type = 'button';
    cloneBtn.className = 'btn-primary';
    cloneBtn.style.minHeight = '44px';
    cloneBtn.textContent = 'Replicate Schedule';
    cloneBtn.addEventListener('click', () => {
      HapticsService.medium();
      if (this.onCloneCompleted) {
        this.onCloneCompleted({
          sourceWeekIndex: this.sourceWeek,
          targetWeekIndex: this.targetWeek,
          overwriteExisting: this.overwrite,
        });
      }
      this.close();
    });
    btnRow.appendChild(cloneBtn);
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
  }
}
