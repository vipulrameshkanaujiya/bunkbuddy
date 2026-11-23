/**
 * BunkBuddy 2.0 — Activity Rings Component
 * 
 * Features:
 * - Concentric dual SVG activity rings:
 *   - Outer ring: Theory attendance track (NMC statutory: 75%, target: ATTENDANCE_TARGET)
 *   - Inner ring: Practical & Clinical Posting track (NMC statutory: 80%)
 * - Settled baseline and post-cutoff attendance counts
 * - Tabular numbers with zero unsanitized innerHTML
 * - Interactive eligibility popover
 * - Full memory cleanup on destroy
 */

import { ATTENDANCE_TARGET, NMC_THEORY_STATUTORY, NMC_PRACTICAL_STATUTORY } from '../../../lib/attendance/config';
import { HapticsService } from '../../services/haptics';

export interface RingTrackData {
  attended: number;
  total: number;
  percentage: number;
}

export interface ActivityRingsOptions {
  theory?: RingTrackData;
  practical?: RingTrackData;
}

export class ActivityRings {
  private container: HTMLElement;
  private theoryData: RingTrackData;
  private practicalData: RingTrackData;
  private rootElement: HTMLElement | null = null;
  private infoBtnHandler: (() => void) | null = null;
  private popoverCloseHandler: (() => void) | null = null;
  private popoverElement: HTMLElement | null = null;

  constructor(container: HTMLElement, options?: ActivityRingsOptions) {
    this.container = container;
    this.theoryData = options?.theory || { attended: 48, total: 60, percentage: 80.0 };
    this.practicalData = options?.practical || { attended: 26, total: 30, percentage: 86.7 };
    this.render();
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = 'glass-card eligibility-card';
    card.setAttribute('aria-label', 'NMC Attendance Activity Rings');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '14px';
    this.rootElement = card;

    // Head
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.alignItems = 'center';
    head.style.justifyContent = 'space-between';

    const titleWrap = document.createElement('div');
    titleWrap.style.display = 'flex';
    titleWrap.style.alignItems = 'center';
    titleWrap.style.gap = '8px';

    const title = document.createElement('h2');
    title.style.fontSize = '16px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.textContent = 'NMC Compliance Rings';
    titleWrap.appendChild(title);

    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.setAttribute('aria-label', 'Explain NMC thresholds');
    infoBtn.style.background = 'none';
    infoBtn.style.border = 'none';
    infoBtn.style.color = 'var(--muted)';
    infoBtn.style.cursor = 'pointer';
    infoBtn.style.display = 'flex';
    infoBtn.style.alignItems = 'center';
    infoBtn.style.padding = '4px';

    const infoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    infoSvg.setAttribute('width', '16');
    infoSvg.setAttribute('height', '16');
    infoSvg.setAttribute('viewBox', '0 0 24 24');
    infoSvg.setAttribute('fill', 'none');
    infoSvg.setAttribute('stroke', 'currentColor');
    infoSvg.setAttribute('stroke-width', '2');
    infoSvg.setAttribute('stroke-linecap', 'round');
    infoSvg.setAttribute('stroke-linejoin', 'round');
    infoSvg.innerHTML = '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
    infoBtn.appendChild(infoSvg);

    this.infoBtnHandler = () => this.togglePopover();
    infoBtn.addEventListener('click', this.infoBtnHandler);
    titleWrap.appendChild(infoBtn);
    head.appendChild(titleWrap);

    const targetBadge = document.createElement('span');
    targetBadge.className = 'notif-badge-pill';
    targetBadge.style.position = 'static';
    targetBadge.style.padding = '2px 8px';
    targetBadge.style.fontSize = '11px';
    const targetPercentDisplay = Math.round(ATTENDANCE_TARGET * 100);
    targetBadge.textContent = `Target: ${targetPercentDisplay}%`;
    head.appendChild(targetBadge);
    card.appendChild(head);

    // Explainer Popover (hidden by default)
    const popover = document.createElement('div');
    popover.className = 'eligi-popover hidden';
    popover.style.background = 'var(--surface-subtle)';
    popover.style.border = '1px solid var(--border-strong)';
    popover.style.borderRadius = 'var(--radius-md)';
    popover.style.padding = '12px';
    popover.style.fontSize = '12px';
    popover.style.lineHeight = '1.4';

    const popoverHeader = document.createElement('div');
    popoverHeader.style.display = 'flex';
    popoverHeader.style.justifyContent = 'space-between';
    popoverHeader.style.alignItems = 'center';
    popoverHeader.style.marginBottom = '6px';

    const popoverTitle = document.createElement('strong');
    popoverTitle.textContent = 'NMC Statutory Minimums';
    popoverHeader.appendChild(popoverTitle);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '12px';
    this.popoverCloseHandler = () => this.hidePopover();
    closeBtn.addEventListener('click', this.popoverCloseHandler);
    popoverHeader.appendChild(closeBtn);
    popover.appendChild(popoverHeader);

    const popoverBody = document.createElement('p');
    popoverBody.style.margin = '0 0 6px 0';
    popoverBody.textContent = `National Medical Commission requires minimum ${Math.round(NMC_THEORY_STATUTORY * 100)}% Theory and ${Math.round(NMC_PRACTICAL_STATUTORY * 100)}% Practical attendance. BunkBuddy adds a 1% safety cushion (${targetPercentDisplay}% target).`;
    popover.appendChild(popoverBody);

    this.popoverElement = popover;
    card.appendChild(popover);

    // Center Concentric Rings SVG
    const ringsWrap = document.createElement('div');
    ringsWrap.style.display = 'flex';
    ringsWrap.style.alignItems = 'center';
    ringsWrap.style.justifyContent = 'center';
    ringsWrap.style.position = 'relative';
    ringsWrap.style.margin = '10px 0';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '160');
    svg.setAttribute('height', '160');
    svg.setAttribute('viewBox', '0 0 160 160');

    // Theory (Outer Ring): radius = 64, circumference = 2 * PI * 64 ≈ 402.12
    const rOuter = 64;
    const cOuter = 2 * Math.PI * rOuter;
    const theoryRatio = Math.min(Math.max(this.theoryData.percentage / 100, 0), 1);
    const theoryOffset = cOuter * (1 - theoryRatio);

    // Practical (Inner Ring): radius = 48, circumference = 2 * PI * 48 ≈ 301.59
    const rInner = 48;
    const cInner = 2 * Math.PI * rInner;
    const pracRatio = Math.min(Math.max(this.practicalData.percentage / 100, 0), 1);
    const pracOffset = cInner * (1 - pracRatio);

    // Outer Track Background
    const outerTrack = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    outerTrack.setAttribute('cx', '80');
    outerTrack.setAttribute('cy', '80');
    outerTrack.setAttribute('r', String(rOuter));
    outerTrack.setAttribute('fill', 'none');
    outerTrack.setAttribute('stroke', 'var(--border)');
    outerTrack.setAttribute('stroke-width', '10');
    svg.appendChild(outerTrack);

    // Outer Ring Fill (Theory)
    const outerFill = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    outerFill.setAttribute('cx', '80');
    outerFill.setAttribute('cy', '80');
    outerFill.setAttribute('r', String(rOuter));
    outerFill.setAttribute('fill', 'none');
    outerFill.setAttribute('stroke', 'var(--text)');
    outerFill.setAttribute('stroke-width', '10');
    outerFill.setAttribute('stroke-linecap', 'round');
    outerFill.setAttribute('stroke-dasharray', String(cOuter));
    outerFill.setAttribute('stroke-dashoffset', String(theoryOffset));
    outerFill.setAttribute('transform', 'rotate(-90 80 80)');
    outerFill.style.transition = 'stroke-dashoffset 0.6s var(--ease-spring)';
    svg.appendChild(outerFill);

    // Inner Track Background
    const innerTrack = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    innerTrack.setAttribute('cx', '80');
    innerTrack.setAttribute('cy', '80');
    innerTrack.setAttribute('r', String(rInner));
    innerTrack.setAttribute('fill', 'none');
    innerTrack.setAttribute('stroke', 'var(--border)');
    innerTrack.setAttribute('stroke-width', '10');
    svg.appendChild(innerTrack);

    // Inner Ring Fill (Practical)
    const innerFill = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    innerFill.setAttribute('cx', '80');
    innerFill.setAttribute('cy', '80');
    innerFill.setAttribute('r', String(rInner));
    innerFill.setAttribute('fill', 'none');
    innerFill.setAttribute('stroke', 'var(--muted-glyph)');
    innerFill.setAttribute('stroke-width', '10');
    innerFill.setAttribute('stroke-linecap', 'round');
    innerFill.setAttribute('stroke-dasharray', String(cInner));
    innerFill.setAttribute('stroke-dashoffset', String(pracOffset));
    innerFill.setAttribute('transform', 'rotate(-90 80 80)');
    innerFill.style.transition = 'stroke-dashoffset 0.6s var(--ease-spring)';
    svg.appendChild(innerFill);

    ringsWrap.appendChild(svg);

    // Center metrics readout
    const centerText = document.createElement('div');
    centerText.style.position = 'absolute';
    centerText.style.display = 'flex';
    centerText.style.flexDirection = 'column';
    centerText.style.alignItems = 'center';
    centerText.style.justifyContent = 'center';

    const avgVal = document.createElement('span');
    avgVal.style.fontFamily = 'var(--font-mono)';
    avgVal.style.fontSize = '20px';
    avgVal.style.fontWeight = '800';
    const overallAvg = ((this.theoryData.percentage + this.practicalData.percentage) / 2).toFixed(1);
    avgVal.textContent = `${overallAvg}%`;
    centerText.appendChild(avgVal);

    const avgSub = document.createElement('span');
    avgSub.style.fontSize = '10px';
    avgSub.style.color = 'var(--muted)';
    avgSub.textContent = 'Overall Avg';
    centerText.appendChild(avgSub);

    ringsWrap.appendChild(centerText);
    card.appendChild(ringsWrap);

    // Stats Grid Footer
    const statsGrid = document.createElement('div');
    statsGrid.style.display = 'grid';
    statsGrid.style.gridTemplateColumns = '1fr 1fr';
    statsGrid.style.gap = '10px';

    // Theory box
    const theoryBox = document.createElement('div');
    theoryBox.style.padding = '10px';
    theoryBox.style.borderRadius = 'var(--radius-md)';
    theoryBox.style.background = 'var(--surface-subtle)';
    theoryBox.style.border = '1px solid var(--border)';

    const tLabel = document.createElement('div');
    tLabel.style.fontSize = '11px';
    tLabel.style.color = 'var(--muted)';
    tLabel.style.marginBottom = '2px';
    tLabel.textContent = `Theory (Min ${Math.round(NMC_THEORY_STATUTORY * 100)}%)`;
    theoryBox.appendChild(tLabel);

    const tVal = document.createElement('div');
    tVal.style.fontFamily = 'var(--font-mono)';
    tVal.style.fontSize = '15px';
    tVal.style.fontWeight = '700';
    tVal.textContent = `${this.theoryData.attended}/${this.theoryData.total} (${this.theoryData.percentage.toFixed(1)}%)`;
    theoryBox.appendChild(tVal);
    statsGrid.appendChild(theoryBox);

    // Practical box
    const practicalBox = document.createElement('div');
    practicalBox.style.padding = '10px';
    practicalBox.style.borderRadius = 'var(--radius-md)';
    practicalBox.style.background = 'var(--surface-subtle)';
    practicalBox.style.border = '1px solid var(--border)';

    const pLabel = document.createElement('div');
    pLabel.style.fontSize = '11px';
    pLabel.style.color = 'var(--muted)';
    pLabel.style.marginBottom = '2px';
    pLabel.textContent = `Practical (Min ${Math.round(NMC_PRACTICAL_STATUTORY * 100)}%)`;
    practicalBox.appendChild(pLabel);

    const pVal = document.createElement('div');
    pVal.style.fontFamily = 'var(--font-mono)';
    pVal.style.fontSize = '15px';
    pVal.style.fontWeight = '700';
    pVal.textContent = `${this.practicalData.attended}/${this.practicalData.total} (${this.practicalData.percentage.toFixed(1)}%)`;
    practicalBox.appendChild(pVal);
    statsGrid.appendChild(practicalBox);

    card.appendChild(statsGrid);
    this.container.appendChild(card);
  }

  public togglePopover(): void {
    if (this.popoverElement) {
      this.popoverElement.classList.toggle('hidden');
      HapticsService.light();
    }
  }

  public hidePopover(): void {
    if (this.popoverElement) {
      this.popoverElement.classList.add('hidden');
    }
  }

  public updateData(theory: RingTrackData, practical: RingTrackData): void {
    this.theoryData = theory;
    this.practicalData = practical;
    this.render();
  }

  public destroy(): void {
    if (this.infoBtnHandler && this.rootElement) {
      const btn = this.rootElement.querySelector('button[aria-label="Explain NMC thresholds"]');
      if (btn) btn.removeEventListener('click', this.infoBtnHandler);
      this.infoBtnHandler = null;
    }
    if (this.popoverCloseHandler && this.popoverElement) {
      const closeBtn = this.popoverElement.querySelector('button');
      if (closeBtn) closeBtn.removeEventListener('click', this.popoverCloseHandler);
      this.popoverCloseHandler = null;
    }
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.popoverElement = null;
  }
}
