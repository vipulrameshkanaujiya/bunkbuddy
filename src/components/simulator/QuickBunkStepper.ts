/**
 * BunkBuddy 2.0 — Quick Bunk Stepper Component
 * 
 * Features:
 * - Stepper controls for simulating misses (min 0, max 30 clamping)
 * - "Skip Next 2 Days" preset chip
 * - Tactile haptic feedback on stepper changes
 * - Dispatches simulation delta without modifying stored baseline
 * - Memory cleanup on destroy
 */

import { HapticsService } from '../../services/haptics';

export interface QuickBunkStepperOptions {
  initialCount?: number;
  onCountChange?: (count: number) => void;
}

export class QuickBunkStepper {
  private container: HTMLElement;
  private count: number = 0;
  private minCount: number = 0;
  private maxCount: number = 30; // Mathematical input clamping constraint
  private rootElement: HTMLElement | null = null;
  private countDisplay: HTMLElement | null = null;
  private minusBtnHandler: (() => void) | null = null;
  private plusBtnHandler: (() => void) | null = null;
  private presetBtnHandler: (() => void) | null = null;
  private onCountChange?: (count: number) => void;

  constructor(container: HTMLElement, options?: QuickBunkStepperOptions) {
    this.container = container;
    this.count = Math.min(Math.max(options?.initialCount || 0, this.minCount), this.maxCount);
    this.onCountChange = options?.onCountChange;
    this.render();
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = 'glass-card sim-card';
    card.id = 'quickBunkSection';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';
    this.rootElement = card;

    // Header with Preset Chip
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.alignItems = 'center';
    head.style.justifyContent = 'space-between';

    const title = document.createElement('h3');
    title.style.fontSize = '15px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'Simulate Missed Classes';
    head.appendChild(title);

    const presetBtn = document.createElement('button');
    presetBtn.type = 'button';
    presetBtn.className = 'btn-secondary';
    presetBtn.style.minHeight = '32px';
    presetBtn.style.padding = '4px 10px';
    presetBtn.style.fontSize = '11px';
    presetBtn.textContent = 'Skip Next 2 Days';
    this.presetBtnHandler = () => {
      this.setCount(6); // 2 days ≈ 6 classes
      HapticsService.medium();
    };
    presetBtn.addEventListener('click', this.presetBtnHandler);
    head.appendChild(presetBtn);
    card.appendChild(head);

    // Stepper Row
    const stepperRow = document.createElement('div');
    stepperRow.style.display = 'flex';
    stepperRow.style.alignItems = 'center';
    stepperRow.style.justifyContent = 'center';
    stepperRow.style.gap = '20px';
    stepperRow.style.padding = '12px 0';

    // Minus Button (min 44x44px touch target)
    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'btn-secondary';
    minusBtn.style.width = '48px';
    minusBtn.style.height = '48px';
    minusBtn.style.borderRadius = '50%';
    minusBtn.style.fontSize = '22px';
    minusBtn.style.padding = '0';
    minusBtn.setAttribute('aria-label', 'Decrease missed classes');
    minusBtn.textContent = '−';
    this.minusBtnHandler = () => {
      if (this.count > this.minCount) {
        this.setCount(this.count - 1);
        HapticsService.light();
      }
    };
    minusBtn.addEventListener('click', this.minusBtnHandler);
    stepperRow.appendChild(minusBtn);

    // Number readout
    const readoutWrap = document.createElement('div');
    readoutWrap.style.display = 'flex';
    readoutWrap.style.flexDirection = 'column';
    readoutWrap.style.alignItems = 'center';
    readoutWrap.style.minWidth = '80px';

    const countVal = document.createElement('span');
    countVal.style.fontFamily = 'var(--font-mono)';
    countVal.style.fontSize = '32px';
    countVal.style.fontWeight = '800';
    countVal.textContent = String(this.count);
    this.countDisplay = countVal;
    readoutWrap.appendChild(countVal);

    const countSub = document.createElement('span');
    countSub.style.fontSize = '12px';
    countSub.style.color = 'var(--muted)';
    countSub.textContent = this.count === 1 ? 'class skipped' : 'classes skipped';
    readoutWrap.appendChild(countSub);
    stepperRow.appendChild(readoutWrap);

    // Plus Button (min 44x44px touch target)
    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'btn-secondary';
    plusBtn.style.width = '48px';
    plusBtn.style.height = '48px';
    plusBtn.style.borderRadius = '50%';
    plusBtn.style.fontSize = '22px';
    plusBtn.style.padding = '0';
    plusBtn.setAttribute('aria-label', 'Increase missed classes');
    plusBtn.textContent = '+';
    this.plusBtnHandler = () => {
      if (this.count < this.maxCount) {
        this.setCount(this.count + 1);
        HapticsService.light();
      }
    };
    plusBtn.addEventListener('click', this.plusBtnHandler);
    stepperRow.appendChild(plusBtn);

    card.appendChild(stepperRow);
    this.container.appendChild(card);
  }

  public setCount(newVal: number): void {
    const clamped = Math.min(Math.max(newVal, this.minCount), this.maxCount);
    this.count = clamped;

    if (this.countDisplay) {
      this.countDisplay.textContent = String(this.count);
      const sub = this.countDisplay.nextElementSibling;
      if (sub) {
        sub.textContent = this.count === 1 ? 'class skipped' : 'classes skipped';
      }
    }

    if (this.onCountChange) {
      this.onCountChange(this.count);
    }
  }

  public getCount(): number {
    return this.count;
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.countDisplay = null;
    this.minusBtnHandler = null;
    this.plusBtnHandler = null;
    this.presetBtnHandler = null;
  }
}
