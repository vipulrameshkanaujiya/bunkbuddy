/**
 * BunkBuddy 2.0 — Verdict Card Component
 * 
 * Features:
 * - Displays simulation verdict: SAFE, TIGHT, or UNSAFE
 * - Explicit blocker subject naming (e.g., Forensic Medicine Practical drops below 80%)
 * - Strictly Apple Monochrome HIG compliant (no unformatted colored badges)
 * - Safe DOM construction (zero unsanitized dynamic innerHTML)
 * - Memory leak free teardown
 */

export type VerdictStatus = 'SAFE' | 'TIGHT' | 'UNSAFE';

export interface VerdictData {
  status: VerdictStatus;
  headline: string;
  blockerMessage?: string;
  projectedOverallPercentage: number;
}

export interface VerdictCardOptions {
  initialData?: VerdictData;
}

export class VerdictCard {
  private container: HTMLElement;
  private data: VerdictData;
  private rootElement: HTMLElement | null = null;

  constructor(container: HTMLElement, options?: VerdictCardOptions) {
    this.container = container;
    this.data = options?.initialData || {
      status: 'SAFE',
      headline: 'Attendance remains above statutory thresholds.',
      blockerMessage: 'All subjects satisfy NMC criteria.',
      projectedOverallPercentage: 81.4,
    };
    this.render();
  }

  public render(): void {
    this.destroy();

    const card = document.createElement('section');
    card.className = `glass-card verdict-card ${this.data.status.toLowerCase()}`;
    card.setAttribute('role', 'status');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '10px';
    card.style.border = '1px solid var(--border-strong)';
    this.rootElement = card;

    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';

    const title = document.createElement('span');
    title.style.fontSize = '12px';
    title.style.color = 'var(--muted)';
    title.style.textTransform = 'uppercase';
    title.style.letterSpacing = '0.5px';
    title.textContent = 'Simulation Verdict';
    head.appendChild(title);

    const badge = document.createElement('span');
    badge.className = 'notif-badge-pill';
    badge.style.position = 'static';
    badge.style.padding = '3px 10px';
    badge.style.fontSize = '11px';
    badge.style.fontWeight = '800';
    badge.textContent = this.data.status;
    head.appendChild(badge);
    card.appendChild(head);

    const headline = document.createElement('h3');
    headline.style.fontSize = '16px';
    headline.style.fontWeight = '700';
    headline.style.margin = '0';
    headline.style.lineHeight = '1.3';
    headline.textContent = this.data.headline;
    card.appendChild(headline);

    if (this.data.blockerMessage) {
      const blocker = document.createElement('p');
      blocker.style.fontSize = '13px';
      blocker.style.color = 'var(--muted)';
      blocker.style.margin = '0';
      blocker.style.lineHeight = '1.4';
      blocker.textContent = this.data.blockerMessage;
      card.appendChild(blocker);
    }

    const pctRow = document.createElement('div');
    pctRow.style.fontSize = '12px';
    pctRow.style.fontFamily = 'var(--font-mono)';
    pctRow.style.color = 'var(--text)';
    pctRow.style.paddingTop = '4px';
    pctRow.textContent = `Projected Average: ${this.data.projectedOverallPercentage.toFixed(1)}%`;
    card.appendChild(pctRow);

    this.container.appendChild(card);
  }

  public updateVerdict(newData: VerdictData): void {
    this.data = newData;
    this.render();
  }

  public destroy(): void {
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
  }
}
