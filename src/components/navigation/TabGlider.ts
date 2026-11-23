/**
 * BunkBuddy 2.0 — Liquid Meniscus Tab Glider
 * 
 * Provides smooth, spring-interpolated sliding indicator under active tabs
 * adhering to Guglielmo Giannattasio Liquid Glass physics and Apple HIG.
 */

export class TabGlider {
  private container: HTMLElement;
  private gliderElement: HTMLElement | null = null;
  private resizeListener: (() => void) | null = null;
  private currentActiveTarget: HTMLElement | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.init();
  }

  private init(): void {
    // Check if glider element already exists
    let glider = this.container.querySelector<HTMLElement>('.tab-glider');
    if (!glider) {
      glider = document.createElement('div');
      glider.className = 'tab-glider';
      glider.setAttribute('aria-hidden', 'true');
      this.container.insertBefore(glider, this.container.firstChild);
    }
    this.gliderElement = glider;

    // Attach resize listener with debounce
    let rafId: number | null = null;
    this.resizeListener = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (this.currentActiveTarget) {
          this.update(this.currentActiveTarget);
        }
      });
    };
    window.addEventListener('resize', this.resizeListener, { passive: true });
    window.addEventListener('orientationchange', this.resizeListener, { passive: true });
  }

  public update(activeElement: HTMLElement): void {
    if (!this.gliderElement || !activeElement) return;
    this.currentActiveTarget = activeElement;

    requestAnimationFrame(() => {
      if (!this.gliderElement) return;
      const targetRect = activeElement.getBoundingClientRect();
      const containerRect = this.container.getBoundingClientRect();

      if (targetRect.width === 0) return;

      const leftOffset = targetRect.left - containerRect.left;
      const gliderWidth = targetRect.width - 6;

      this.gliderElement.style.width = `${gliderWidth}px`;
      this.gliderElement.style.transform = `translateX(${leftOffset + 3}px)`;
      this.gliderElement.style.display = 'block';
    });
  }

  public destroy(): void {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      window.removeEventListener('orientationchange', this.resizeListener);
      this.resizeListener = null;
    }
    if (this.gliderElement && this.gliderElement.parentNode) {
      this.gliderElement.parentNode.removeChild(this.gliderElement);
      this.gliderElement = null;
    }
    this.currentActiveTarget = null;
  }
}
