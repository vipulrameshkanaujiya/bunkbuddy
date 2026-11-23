/**
 * BunkBuddy 2.0 — Companion Avatar Component
 * 
 * Renders the AIIMS Patna academic owl companion with:
 * - Dynamic speech bubble (strict textContent sanitization)
 * - Three visual states: idle, success, alert
 * - Spring pop physics on tap with tactile haptic feedback
 * - Memory-leak safe event listener management
 */

import { HapticsService } from '../../services/haptics';

export type CompanionMood = 'idle' | 'success' | 'alert';

export interface CompanionAvatarOptions {
  name?: string;
  initialMood?: CompanionMood;
  initialMessage?: string;
  onTap?: () => void;
}

export class CompanionAvatar {
  private container: HTMLElement;
  private wrapElement: HTMLElement | null = null;
  private bubbleElement: HTMLElement | null = null;
  private imgElement: HTMLImageElement | null = null;
  private mood: CompanionMood = 'idle';
  private currentMessage: string = '';
  private clickHandler: (() => void) | null = null;
  private customOnTap?: () => void;

  constructor(container: HTMLElement, options?: CompanionAvatarOptions) {
    this.container = container;
    this.mood = options?.initialMood || 'idle';
    this.currentMessage = options?.initialMessage || 'Ready for clinicals?';
    this.customOnTap = options?.onTap;
    this.render();
  }

  public render(): void {
    this.destroy();

    const wrap = document.createElement('div');
    wrap.className = 'companion-wrap';
    this.wrapElement = wrap;

    // Bubble
    const bubble = document.createElement('div');
    bubble.className = 'companion-bubble show';
    bubble.setAttribute('role', 'status');
    bubble.setAttribute('aria-live', 'polite');
    bubble.textContent = this.currentMessage; // Safe DOM text node
    this.bubbleElement = bubble;
    wrap.appendChild(bubble);

    // Image
    const img = document.createElement('img');
    img.className = 'companion-img';
    img.alt = 'BunkBuddy Owl Companion';
    img.src = this.getAssetForMood(this.mood);
    img.style.width = '48px';
    img.style.height = '48px';
    img.style.maxWidth = '48px';
    img.style.maxHeight = '48px';
    img.style.objectFit = 'contain';
    img.style.flexShrink = '0';
    img.style.display = 'block';
    img.style.borderRadius = 'var(--radius)';
    this.imgElement = img;
    wrap.appendChild(img);

    // Tap interaction with pop physics & haptics
    this.clickHandler = () => {
      this.pop();
      HapticsService.light();
      if (this.customOnTap) {
        this.customOnTap();
      }
    };
    wrap.addEventListener('click', this.clickHandler);

    this.container.appendChild(wrap);
  }

  public setMessage(msg: string): void {
    this.currentMessage = msg;
    if (this.bubbleElement) {
      this.bubbleElement.textContent = msg; // Strict text node creation (zero innerHTML)
      this.bubbleElement.classList.remove('show');
      // trigger reflow for smooth re-animation
      void this.bubbleElement.offsetWidth;
      this.bubbleElement.classList.add('show');
    }
  }

  public setMood(mood: CompanionMood): void {
    this.mood = mood;
    if (this.imgElement) {
      this.imgElement.src = this.getAssetForMood(mood);
    }
  }

  public pop(): void {
    if (!this.imgElement) return;
    this.imgElement.classList.remove('pop');
    void this.imgElement.offsetWidth;
    this.imgElement.classList.add('pop');
    setTimeout(() => {
      if (this.imgElement) {
        this.imgElement.classList.remove('pop');
      }
    }, 300);
  }

  private getAssetForMood(mood: CompanionMood): string {
    switch (mood) {
      case 'success':
        return './companion/success.png';
      case 'alert':
        return './companion/alert.png';
      case 'idle':
      default:
        return './companion/idle.png';
    }
  }

  public destroy(): void {
    if (this.wrapElement && this.clickHandler) {
      this.wrapElement.removeEventListener('click', this.clickHandler);
      this.clickHandler = null;
    }
    if (this.wrapElement && this.wrapElement.parentNode) {
      this.wrapElement.parentNode.removeChild(this.wrapElement);
      this.wrapElement = null;
    }
    this.bubbleElement = null;
    this.imgElement = null;
  }
}
