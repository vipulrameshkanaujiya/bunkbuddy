/**
 * BunkBuddy 2.0 — Class Filter Component
 * 
 * Features:
 * - Search input for topic, faculty, subject code with length clamping & sanitization
 * - Segmented filter control: All, Lectures, Practicals, Seminars
 * - Clean event listener management
 */

import DOMPurify from 'dompurify';
import { HapticsService } from '../../services/haptics';

export type ClassTypeFilter = 'all' | 'Lecture' | 'Practical' | 'Seminar';

export interface ClassFilterOptions {
  onSearchChange?: (query: string) => void;
  onTypeChange?: (type: ClassTypeFilter) => void;
}

export class ClassFilter {
  private container: HTMLElement;
  private currentQuery: string = '';
  private currentType: ClassTypeFilter = 'all';
  private rootElement: HTMLElement | null = null;
  private inputElement: HTMLInputElement | null = null;
  private inputHandler: ((e: Event) => void) | null = null;
  private segButtons: Map<ClassTypeFilter, HTMLButtonElement> = new Map();
  private onSearchChange?: (query: string) => void;
  private onTypeChange?: (type: ClassTypeFilter) => void;

  constructor(container: HTMLElement, options?: ClassFilterOptions) {
    this.container = container;
    this.onSearchChange = options?.onSearchChange;
    this.onTypeChange = options?.onTypeChange;
    this.render();
  }

  public render(): void {
    this.destroy();

    const root = document.createElement('div');
    root.className = 'class-filter-bar';
    root.style.display = 'flex';
    root.style.flexDirection = 'column';
    root.style.gap = '10px';
    root.style.marginBottom = '14px';
    this.rootElement = root;

    // Search Input Field
    const inputWrap = document.createElement('div');
    inputWrap.style.position = 'relative';
    inputWrap.style.display = 'flex';
    inputWrap.style.alignItems = 'center';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Search topic or faculty...';
    input.maxLength = 50; // Strict length clamping
    input.className = 'filter-input';
    input.style.width = '100%';
    input.style.minHeight = '44px';
    input.style.padding = '10px 14px';
    input.style.borderRadius = 'var(--radius-md)';
    input.style.border = '1px solid var(--border)';
    input.style.background = 'var(--card)';
    input.style.color = 'var(--text)';
    input.style.fontSize = '14px';
    input.style.outline = 'none';
    input.style.boxSizing = 'border-box';
    this.inputElement = input;

    this.inputHandler = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const sanitized = DOMPurify.sanitize(target.value).trim().slice(0, 50);
      this.currentQuery = sanitized;
      if (this.onSearchChange) {
        this.onSearchChange(sanitized);
      }
    };
    input.addEventListener('input', this.inputHandler);
    inputWrap.appendChild(input);
    root.appendChild(inputWrap);

    // Segmented Type Filter Control
    const segGroup = document.createElement('div');
    segGroup.className = 'glass-segmented';
    segGroup.style.display = 'flex';
    segGroup.style.gap = '4px';
    segGroup.style.padding = '3px';
    segGroup.style.borderRadius = 'var(--radius-pill)';
    segGroup.style.background = 'var(--surface-subtle)';
    segGroup.style.border = '1px solid var(--border)';

    const types: { key: ClassTypeFilter; label: string }[] = [
      { key: 'all', label: 'All' },
      { key: 'Lecture', label: 'Lectures' },
      { key: 'Practical', label: 'Practicals' },
      { key: 'Seminar', label: 'Seminars' },
    ];

    for (const item of types) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seg-btn ${this.currentType === item.key ? 'active' : ''}`;
      btn.style.flex = '1';
      btn.style.minHeight = '36px';
      btn.style.borderRadius = 'var(--radius-pill)';
      btn.style.border = 'none';
      btn.style.background = this.currentType === item.key ? 'var(--card)' : 'transparent';
      btn.style.color = this.currentType === item.key ? 'var(--text)' : 'var(--muted)';
      btn.style.fontWeight = this.currentType === item.key ? '700' : '500';
      btn.style.fontSize = '12px';
      btn.style.cursor = 'pointer';
      btn.style.boxShadow = this.currentType === item.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none';
      btn.textContent = item.label;

      btn.addEventListener('click', () => {
        if (this.currentType !== item.key) {
          this.currentType = item.key;
          HapticsService.light();
          this.updateSegmentedUI();
          if (this.onTypeChange) {
            this.onTypeChange(item.key);
          }
        }
      });

      this.segButtons.set(item.key, btn);
      segGroup.appendChild(btn);
    }

    root.appendChild(segGroup);
    this.container.appendChild(root);
  }

  private updateSegmentedUI(): void {
    this.segButtons.forEach((btn, key) => {
      const active = key === this.currentType;
      btn.style.background = active ? 'var(--card)' : 'transparent';
      btn.style.color = active ? 'var(--text)' : 'var(--muted)';
      btn.style.fontWeight = active ? '700' : '500';
      btn.style.boxShadow = active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none';
    });
  }

  public getQuery(): string {
    return this.currentQuery;
  }

  public getType(): ClassTypeFilter {
    return this.currentType;
  }

  public destroy(): void {
    if (this.inputElement && this.inputHandler) {
      this.inputElement.removeEventListener('input', this.inputHandler);
      this.inputHandler = null;
    }
    this.segButtons.clear();
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
      this.rootElement = null;
    }
  }
}
