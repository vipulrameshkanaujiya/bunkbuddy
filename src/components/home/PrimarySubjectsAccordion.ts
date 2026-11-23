/**
 * BunkBuddy 2.0 — Primary Subjects Accordion Component
 * 
 * Features:
 * - Collapsible accordion on Home tab displaying Preclinical Primary Subjects
 * - Displays Theory & Practical attendance rings for Anatomy, Physiology, Biochemistry
 * - Connects to attendanceStore.records
 * - Apple HIG Monochrome circular progress geometry
 * - Clean lifecycle teardown
 */

import { HapticsService } from '../../services/haptics';
import { attendanceStore, SubjectAttendanceRecord } from '../../store/attendanceStore';

const RING_CIRCUMFERENCE = 122.52; // 2 * Math.PI * 19.5

export class PrimarySubjectsAccordion {
  private container: HTMLElement;
  private rootElement: HTMLElement | null = null;
  private triggerBtn: HTMLButtonElement | null = null;
  private listElement: HTMLUListElement | null = null;
  private isExpanded: boolean = true;
  private clickHandler: (() => void) | null = null;
  private unsubscribe: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public render(): void {
    this.destroy();

    const section = document.createElement('section');
    section.className = 'accordion';
    this.rootElement = section;

    // Trigger button
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-trigger';
    trigger.setAttribute('aria-expanded', this.isExpanded ? 'true' : 'false');
    this.triggerBtn = trigger;

    const triggerTitle = document.createElement('span');
    triggerTitle.textContent = 'Primary Subjects';
    trigger.appendChild(triggerTitle);

    const chevron = document.createElement('span');
    chevron.className = 'accordion-chevron';
    chevron.textContent = '▾';
    trigger.appendChild(chevron);
    section.appendChild(trigger);

    // List
    const list = document.createElement('ul');
    list.className = `subject-list ${this.isExpanded ? '' : 'hidden'}`;
    this.listElement = list;

    const records = attendanceStore.getState().records;
    const subjects = ['ANAT', 'PHYSIO', 'BIOCHEM'];

    for (const code of subjects) {
      const rec = records[code];
      if (!rec) continue;
      const item = this.createSubjectItem(rec);
      list.appendChild(item);
    }
    section.appendChild(list);

    this.clickHandler = () => {
      this.isExpanded = !this.isExpanded;
      HapticsService.light();
      if (this.triggerBtn) {
        this.triggerBtn.setAttribute('aria-expanded', this.isExpanded ? 'true' : 'false');
      }
      if (this.listElement) {
        this.listElement.classList.toggle('hidden', !this.isExpanded);
      }
    };
    trigger.addEventListener('click', this.clickHandler);

    this.unsubscribe = attendanceStore.subscribe(() => {
      this.refreshRecords();
    });

    this.container.appendChild(section);
  }

  private createSubjectItem(rec: SubjectAttendanceRecord): HTMLElement {
    const li = document.createElement('li');
    li.className = 'subject-item';

    const head = document.createElement('div');
    head.className = 'subject-head';
    const name = document.createElement('span');
    name.className = 'subject-name';
    name.textContent = rec.subjectName;
    head.appendChild(name);
    li.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'rings-grid';

    // Theory Ring
    const theoryPct = rec.theoryTotal > 0
      ? Math.round((rec.theoryAttended / rec.theoryTotal) * 100)
      : 0;
    const theoryRing = this.createRingItem('Theory', theoryPct, rec.theoryAttended, rec.theoryTotal);
    grid.appendChild(theoryRing);

    // Practical Ring
    const practicalPct = rec.practicalTotal > 0
      ? Math.round((rec.practicalAttended / rec.practicalTotal) * 100)
      : 0;
    const practicalRing = this.createRingItem('Practical', practicalPct, rec.practicalAttended, rec.practicalTotal);
    grid.appendChild(practicalRing);

    li.appendChild(grid);
    return li;
  }

  private createRingItem(label: string, pct: number, attended: number, total: number): HTMLElement {
    const item = document.createElement('div');
    item.className = 'ring-item';

    const ringBox = document.createElement('div');
    ringBox.className = 'ring-box';

    const offset = RING_CIRCUMFERENCE * (1 - pct / 100);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '48');
    svg.setAttribute('height', '48');
    svg.setAttribute('viewBox', '0 0 48 48');

    const circleTrack = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circleTrack.setAttribute('class', 'ring-track');
    circleTrack.setAttribute('cx', '24');
    circleTrack.setAttribute('cy', '24');
    circleTrack.setAttribute('r', '19.5');
    circleTrack.setAttribute('stroke-width', '4.5');
    svg.appendChild(circleTrack);

    const circleFill = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circleFill.setAttribute('class', 'ring-fill');
    circleFill.setAttribute('cx', '24');
    circleFill.setAttribute('cy', '24');
    circleFill.setAttribute('r', '19.5');
    circleFill.setAttribute('stroke-width', '4.5');
    circleFill.setAttribute('stroke-linecap', 'round');
    circleFill.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
    circleFill.setAttribute('stroke-dashoffset', String(offset));
    svg.appendChild(circleFill);

    ringBox.appendChild(svg);

    const pctSpan = document.createElement('span');
    pctSpan.className = 'ring-pct';
    pctSpan.textContent = `${pct}%`;
    ringBox.appendChild(pctSpan);

    item.appendChild(ringBox);

    const textWrap = document.createElement('div');
    const labelSpan = document.createElement('span');
    labelSpan.className = 'ring-label';
    labelSpan.textContent = label;
    textWrap.appendChild(labelSpan);

    const countSpan = document.createElement('span');
    countSpan.className = 'ring-count';
    countSpan.textContent = `${attended}/${total}`;
    textWrap.appendChild(countSpan);

    item.appendChild(textWrap);
    return item;
  }

  public refreshRecords(): void {
    if (!this.listElement) return;
    this.listElement.innerHTML = '';
    const records = attendanceStore.getState().records;
    const subjects = ['ANAT', 'PHYSIO', 'BIOCHEM'];

    for (const code of subjects) {
      const rec = records[code];
      if (!rec) continue;
      const item = this.createSubjectItem(rec);
      this.listElement.appendChild(item);
    }
  }

  public destroy(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    if (this.triggerBtn && this.clickHandler) {
      this.triggerBtn.removeEventListener('click', this.clickHandler);
      this.clickHandler = null;
    }
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.triggerBtn = null;
    this.listElement = null;
  }
}
