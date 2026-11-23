/**
 * BunkBuddy 2.0 — Past Attendance Accordion Component
 * 
 * Features:
 * - Collapsible monthly historical records in reverse chronological order
 * - Displays Theory & Practical breakdown for audit compliance (NMC 5-year retention)
 * - Safe CSV and report export triggers
 * - Memory leak free event management
 */

import { HapticsService } from '../../services/haptics';

export interface MonthlyAttendanceRecord {
  monthName: string; // e.g. "October 2026"
  theoryAttended: number;
  theoryTotal: number;
  practicalAttended: number;
  practicalTotal: number;
}

export interface PastAccordionOptions {
  records?: MonthlyAttendanceRecord[];
}

export class PastAccordion {
  private container: HTMLElement;
  private isExpanded: boolean = false;
  private records: MonthlyAttendanceRecord[];
  private rootElement: HTMLElement | null = null;
  private triggerHandler: (() => void) | null = null;
  private exportCsvHandler: (() => void) | null = null;

  constructor(container: HTMLElement, options?: PastAccordionOptions) {
    this.container = container;
    this.records = options?.records || [
      {
        monthName: 'October 2026',
        theoryAttended: 38,
        theoryTotal: 44,
        practicalAttended: 20,
        practicalTotal: 22,
      },
      {
        monthName: 'September 2026',
        theoryAttended: 42,
        theoryTotal: 48,
        practicalAttended: 18,
        practicalTotal: 20,
      },
      {
        monthName: 'August 2026',
        theoryAttended: 36,
        theoryTotal: 42,
        practicalAttended: 16,
        practicalTotal: 18,
      },
    ];
    this.render();
  }

  public render(): void {
    this.destroy();

    const section = document.createElement('section');
    section.className = 'glass-card accordion-card';
    this.rootElement = section;

    // Trigger Header
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-trigger';
    trigger.style.width = '100%';
    trigger.style.display = 'flex';
    trigger.style.alignItems = 'center';
    trigger.style.justifyContent = 'space-between';
    trigger.style.background = 'none';
    trigger.style.border = 'none';
    trigger.style.padding = '0';
    trigger.style.color = 'var(--text)';
    trigger.style.cursor = 'pointer';
    trigger.setAttribute('aria-expanded', this.isExpanded ? 'true' : 'false');

    const titleWrap = document.createElement('div');
    titleWrap.style.display = 'flex';
    titleWrap.style.alignItems = 'center';
    titleWrap.style.gap = '8px';

    const title = document.createElement('span');
    title.style.fontSize = '15px';
    title.style.fontWeight = '600';
    title.textContent = 'Past Attendance (Monthly Records)';
    titleWrap.appendChild(title);
    trigger.appendChild(titleWrap);

    const chevron = document.createElement('span');
    chevron.className = 'accordion-chevron';
    chevron.style.fontSize = '12px';
    chevron.style.transition = 'transform 200ms ease';
    chevron.style.transform = this.isExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
    chevron.textContent = '▾';
    trigger.appendChild(chevron);

    this.triggerHandler = () => {
      this.isExpanded = !this.isExpanded;
      HapticsService.light();
      this.render();
    };
    trigger.addEventListener('click', this.triggerHandler);
    section.appendChild(trigger);

    // Collapsible Content
    if (this.isExpanded) {
      const content = document.createElement('div');
      content.style.marginTop = '14px';
      content.style.display = 'flex';
      content.style.flexDirection = 'column';
      content.style.gap = '10px';

      for (const rec of this.records) {
        const itemCard = document.createElement('div');
        itemCard.style.padding = '10px 12px';
        itemCard.style.borderRadius = 'var(--radius-md)';
        itemCard.style.background = 'var(--surface-subtle)';
        itemCard.style.border = '1px solid var(--border)';

        const mTitle = document.createElement('div');
        mTitle.style.fontWeight = '700';
        mTitle.style.fontSize = '13px';
        mTitle.style.marginBottom = '6px';
        mTitle.textContent = rec.monthName;
        itemCard.appendChild(mTitle);

        const row = document.createElement('div');
        row.style.display = 'grid';
        row.style.gridTemplateColumns = '1fr 1fr';
        row.style.gap = '8px';
        row.style.fontSize = '12px';

        const tCol = document.createElement('div');
        const tPct = ((rec.theoryAttended / rec.theoryTotal) * 100).toFixed(1);
        tCol.textContent = `Theory: ${rec.theoryAttended}/${rec.theoryTotal} (${tPct}%)`;
        row.appendChild(tCol);

        const pCol = document.createElement('div');
        const pPct = ((rec.practicalAttended / rec.practicalTotal) * 100).toFixed(1);
        pCol.textContent = `Practical: ${rec.practicalAttended}/${rec.practicalTotal} (${pPct}%)`;
        row.appendChild(pCol);

        itemCard.appendChild(row);
        content.appendChild(itemCard);
      }

      // Export Buttons
      const exportRow = document.createElement('div');
      exportRow.style.display = 'flex';
      exportRow.style.gap = '8px';
      exportRow.style.marginTop = '6px';

      const exportCsvBtn = document.createElement('button');
      exportCsvBtn.type = 'button';
      exportCsvBtn.className = 'btn-secondary';
      exportCsvBtn.style.flex = '1';
      exportCsvBtn.style.minHeight = '40px';
      exportCsvBtn.style.fontSize = '12px';
      exportCsvBtn.textContent = '📥 Export CSV';

      this.exportCsvHandler = () => {
        HapticsService.medium();
        this.exportCSV();
      };
      exportCsvBtn.addEventListener('click', this.exportCsvHandler);
      exportRow.appendChild(exportCsvBtn);

      content.appendChild(exportRow);
      section.appendChild(content);
    }

    this.container.appendChild(section);
  }

  private exportCSV(): void {
    const rows = [
      ['Month', 'Theory Attended', 'Theory Total', 'Theory %', 'Practical Attended', 'Practical Total', 'Practical %'],
      ...this.records.map((r) => [
        r.monthName,
        String(r.theoryAttended),
        String(r.theoryTotal),
        `${((r.theoryAttended / r.theoryTotal) * 100).toFixed(1)}%`,
        String(r.practicalAttended),
        String(r.practicalTotal),
        `${((r.practicalAttended / r.practicalTotal) * 100).toFixed(1)}%`,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bunkbuddy_attendance_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
    this.triggerHandler = null;
    this.exportCsvHandler = null;
  }
}
