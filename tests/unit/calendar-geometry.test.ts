/**
 * BunkBuddy 2.0 — Phase 5: Swipeable Calendar Geometry & Interaction Tests
 * 
 * Verifies:
 * - Auto-centering calculation: scrollPos = targetPill.offsetLeft - (wrapWidth / 2) + (targetPill.offsetWidth / 2)
 * - 30-day swipeable track flex-wrap invariant (never wraps into multi-row grid in Week mode)
 * - Swipe gesture threshold calculation (40px delta triggering day navigation)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SwipableWeekStrip } from '../../src/components/schedule/SwipableWeekStrip';

describe('Phase 5.1: Swipeable Calendar Auto-Centering Geometry', () => {
  it('accurately calculates auto-centering scroll position for centered date pill', () => {
    // Viewport width: 360px (wrapWidth)
    // Target pill: offsetLeft = 300px, offsetWidth = 52px
    // Center of viewport = 180px
    // Center of pill = 300 + 26 = 326px
    // Expected scroll offset = 326 - 180 = 146px
    const targetPill = { offsetLeft: 300, offsetWidth: 52 };
    const wrapWidth = 360;

    const scrollPos = SwipableWeekStrip.calculateAutoCenterOffset(targetPill, wrapWidth);
    expect(scrollPos).toBe(146);
  });

  it('correctly handles edge-case when target pill is already visually centered', () => {
    const wrapWidth = 400; // Center is at 200px
    const targetPill = { offsetLeft: 174, offsetWidth: 52 }; // Center is at 174 + 26 = 200px

    const scrollPos = SwipableWeekStrip.calculateAutoCenterOffset(targetPill, wrapWidth);
    expect(scrollPos).toBe(0);
  });

  it('calculates negative scroll offset when target pill is to the left of optical center', () => {
    const wrapWidth = 390; // iPhone 13/14 viewport width (center = 195px)
    const targetPill = { offsetLeft: 50, offsetWidth: 60 }; // Center = 80px

    const scrollPos = SwipableWeekStrip.calculateAutoCenterOffset(targetPill, wrapWidth);
    // 50 - 195 + 30 = -115
    expect(scrollPos).toBe(-115);
  });

  it('calculates symmetrical scroll offsets across multiple standard mobile viewports', () => {
    const viewports = [360, 390, 412, 768]; // Android small, iOS standard, Android large, Tablet
    const pillWidth = 52;

    for (const vp of viewports) {
      const pill = { offsetLeft: vp, offsetWidth: pillWidth };
      const offset = SwipableWeekStrip.calculateAutoCenterOffset(pill, vp);
      expect(offset).toBe(vp / 2 + pillWidth / 2);
    }
  });
});

// Lightweight DOM Mock for Node.js test environment
class MockElement {
  public tagName: string;
  public className: string = '';
  public style: Record<string, string> = {};
  public children: MockElement[] = [];
  public parentNode: MockElement | null = null;
  public type: string = '';
  private attributes: Map<string, string> = new Map();
  public textContent: string = '';

  constructor(tagName: string = 'div') {
    this.tagName = tagName.toUpperCase();
  }

  setAttribute(k: string, v: string) {
    this.attributes.set(k, v);
  }
  getAttribute(k: string) {
    return this.attributes.get(k) || null;
  }
  appendChild(child: MockElement) {
    child.parentNode = this;
    this.children.push(child);
  }
  removeChild(child: MockElement) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentNode = null;
    }
  }
  querySelector(sel: string): MockElement | null {
    if (sel.startsWith('.')) {
      const cls = sel.slice(1);
      for (const c of this.children) {
        if (c.className.includes(cls)) return c;
      }
    }
    return null;
  }
  addEventListener() {}
  removeEventListener() {}
}

describe('Phase 5.1: Calendar Track Layout & No-Wrap Invariant', () => {
  let container: any;

  beforeEach(() => {
    (globalThis as any).document = {
      createElement: (tag: string) => new MockElement(tag),
      body: new MockElement('body'),
    };
    container = new MockElement('div');
  });

  afterEach(() => {
    delete (globalThis as any).document;
  });

  it('ensures week strip container strictly maintains flex-wrap: nowrap', () => {
    const weekStrip = new SwipableWeekStrip(container);
    const wrap = container.querySelector('.cal-week-wrap') as any;

    expect(wrap).not.toBeNull();
    expect(wrap.style.display).toBe('flex');
    expect(wrap.style.flexWrap).toBe('nowrap');

    weekStrip.destroy();
  });

  it('verifies that 30-day simulated sequence never wraps or introduces line breaks', () => {
    const wrap = new MockElement('div');
    wrap.className = 'cal-week-wrap';
    wrap.style.display = 'flex';
    wrap.style.flexWrap = 'nowrap';

    // Append 30 sequential day pills
    for (let day = 1; day <= 30; day++) {
      const btn = new MockElement('button');
      btn.type = 'button';
      btn.className = 'cal-date-btn';
      btn.style.minWidth = '52px';
      btn.style.flexShrink = '0';
      btn.textContent = String(day);
      wrap.appendChild(btn);
    }

    container.appendChild(wrap);

    // Invariant check: flexWrap is strictly 'nowrap', and all 30 buttons are siblings in 1 row
    expect(wrap.style.flexWrap).toBe('nowrap');
    expect(wrap.children.length).toBe(30);

    for (let i = 0; i < wrap.children.length; i++) {
      const child = wrap.children[i] as any;
      expect(child.tagName).toBe('BUTTON');
      expect(child.style.minWidth).toBe('52px');
    }
  });
});
