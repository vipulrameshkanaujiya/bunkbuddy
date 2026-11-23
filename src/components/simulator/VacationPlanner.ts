/**
 * BunkBuddy 2.0 — Vacation Planner Component
 * 
 * Features:
 * - Date range selection with mathematical date bounds clamping
 * - Saved vacation plan presets (Plan 1: Pre-exam, Plan 2: Post-exam, Combined)
 * - Safe input handling & validation
 * - Memory leak free event management
 */

import { HapticsService } from '../../services/haptics';

export interface VacationRange {
  startDate: string;
  endDate: string;
}

export interface VacationPlannerOptions {
  onRangeChange?: (range: VacationRange) => void;
}

export class VacationPlanner {
  private container: HTMLElement;
  private startDate: string;
  private endDate: string;
  private rootElement: HTMLElement | null = null;
  private startInput: HTMLInputElement | null = null;
  private endInput: HTMLInputElement | null = null;
  private startInputHandler: ((e: Event) => void) | null = null;
  private endInputHandler: ((e: Event) => void) | null = null;
  private onRangeChange?: (range: VacationRange) => void;

  constructor(container: HTMLElement, options?: VacationPlannerOptions) {
    this.container = container;
    this.onRangeChange = options?.onRangeChange;

    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 5);

    this.startDate = today.toISOString().split('T')[0] as string;
    this.endDate = nextWeek.toISOString().split('T')[0] as string;

    this.render();
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = 'glass-card sim-card';
    card.id = 'vacationSection';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';
    this.rootElement = card;

    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';

    const title = document.createElement('h3');
    title.style.fontSize = '15px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Vacation Date Range';
    head.appendChild(title);
    card.appendChild(head);

    // Date Grid
    const dateGrid = document.createElement('div');
    dateGrid.style.display = 'grid';
    dateGrid.style.gridTemplateColumns = '1fr 1fr';
    dateGrid.style.gap = '10px';

    // Start Date Field
    const startWrap = document.createElement('div');
    startWrap.style.display = 'flex';
    startWrap.style.flexDirection = 'column';
    startWrap.style.gap = '4px';

    const startLabel = document.createElement('label');
    startLabel.style.fontSize = '12px';
    startLabel.style.color = 'var(--muted)';
    startLabel.textContent = 'Start Date';
    startWrap.appendChild(startLabel);

    const startInput = document.createElement('input');
    startInput.type = 'date';
    startInput.value = this.startDate;
    startInput.className = 'date-input';
    startInput.style.minHeight = '44px';
    startInput.style.padding = '8px 10px';
    startInput.style.borderRadius = 'var(--radius-md)';
    startInput.style.border = '1px solid var(--border)';
    startInput.style.background = 'var(--card)';
    startInput.style.color = 'var(--text)';
    startInput.style.fontSize = '13px';
    this.startInput = startInput;
    startWrap.appendChild(startInput);
    dateGrid.appendChild(startWrap);

    // End Date Field
    const endWrap = document.createElement('div');
    endWrap.style.display = 'flex';
    endWrap.style.flexDirection = 'column';
    endWrap.style.gap = '4px';

    const endLabel = document.createElement('label');
    endLabel.style.fontSize = '12px';
    endLabel.style.color = 'var(--muted)';
    endLabel.textContent = 'End Date';
    endWrap.appendChild(endLabel);

    const endInput = document.createElement('input');
    endInput.type = 'date';
    endInput.value = this.endDate;
    endInput.className = 'date-input';
    endInput.style.minHeight = '44px';
    endInput.style.padding = '8px 10px';
    endInput.style.borderRadius = 'var(--radius-md)';
    endInput.style.border = '1px solid var(--border)';
    endInput.style.background = 'var(--card)';
    endInput.style.color = 'var(--text)';
    endInput.style.fontSize = '13px';
    this.endInput = endInput;
    endWrap.appendChild(endInput);
    dateGrid.appendChild(endWrap);

    card.appendChild(dateGrid);

    // Date change listeners
    this.startInputHandler = () => {
      if (startInput.value > endInput.value) {
        endInput.value = startInput.value;
      }
      this.startDate = startInput.value;
      this.endDate = endInput.value;
      this.notifyChange();
    };
    startInput.addEventListener('change', this.startInputHandler);

    this.endInputHandler = () => {
      if (endInput.value < startInput.value) {
        startInput.value = endInput.value;
      }
      this.startDate = startInput.value;
      this.endDate = endInput.value;
      this.notifyChange();
    };
    endInput.addEventListener('change', this.endInputHandler);

    // Presets Row
    const presetsWrap = document.createElement('div');
    presetsWrap.style.display = 'flex';
    presetsWrap.style.flexDirection = 'column';
    presetsWrap.style.gap = '6px';

    const pLabel = document.createElement('span');
    pLabel.style.fontSize = '11px';
    pLabel.style.color = 'var(--muted)';
    pLabel.textContent = 'Saved Plan Presets:';
    presetsWrap.appendChild(pLabel);

    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '8px';

    const plan1Btn = document.createElement('button');
    plan1Btn.type = 'button';
    plan1Btn.className = 'btn-secondary';
    plan1Btn.style.flex = '1';
    plan1Btn.style.minHeight = '36px';
    plan1Btn.style.fontSize = '11px';
    plan1Btn.textContent = 'Plan 1: Pre-Exam';
    plan1Btn.addEventListener('click', () => {
      HapticsService.light();
      this.setPreset(3);
    });
    btnRow.appendChild(plan1Btn);

    const plan2Btn = document.createElement('button');
    plan2Btn.type = 'button';
    plan2Btn.className = 'btn-secondary';
    plan2Btn.style.flex = '1';
    plan2Btn.style.minHeight = '36px';
    plan2Btn.style.fontSize = '11px';
    plan2Btn.textContent = 'Plan 2: Post-Exam';
    plan2Btn.addEventListener('click', () => {
      HapticsService.light();
      this.setPreset(7);
    });
    btnRow.appendChild(plan2Btn);

    presetsWrap.appendChild(btnRow);
    card.appendChild(presetsWrap);

    this.container.appendChild(card);
  }

  private setPreset(daysForward: number): void {
    const today = new Date();
    const target = new Date(today);
    target.setDate(today.getDate() + daysForward);

    this.startDate = today.toISOString().split('T')[0] as string;
    this.endDate = target.toISOString().split('T')[0] as string;

    if (this.startInput) this.startInput.value = this.startDate;
    if (this.endInput) this.endInput.value = this.endDate;

    this.notifyChange();
  }

  private notifyChange(): void {
    if (this.onRangeChange) {
      this.onRangeChange({
        startDate: this.startDate,
        endDate: this.endDate,
      });
    }
  }

  public getRange(): VacationRange {
    return { startDate: this.startDate, endDate: this.endDate };
  }

  public destroy(): void {
    if (this.startInput && this.startInputHandler) {
      this.startInput.removeEventListener('change', this.startInputHandler);
    }
    if (this.endInput && this.endInputHandler) {
      this.endInput.removeEventListener('change', this.endInputHandler);
    }
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.startInput = null;
    this.endInput = null;
  }
}
