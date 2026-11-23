/**
 * BunkBuddy 2.0 — Universal HTML & Text Sanitizer (XSS Defense)
 * 
 * In Browser/Capacitor: delegates to DOMPurify.
 * In Node/SSR test environments: provides robust structural tag/handler neutralization.
 */
import DOMPurify from 'dompurify';

export class HtmlSanitizer {
  public static sanitize(input: string): string {
    if (!input) return '';

    // If DOMPurify is initialized with a window/DOM
    if (typeof DOMPurify?.sanitize === 'function') {
      return DOMPurify.sanitize(input, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'span', 'p'],
        ALLOWED_ATTR: ['class'],
      });
    }

    // Defensive regex neutralization for non-DOM/test contexts
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, '')
      .replace(/<body\b[^>]*>/gi, '')
      .replace(/<\/body>/gi, '')
      .replace(/<details\b[^>]*>/gi, '')
      .replace(/<\/details>/gi, '')
      .replace(/<a\b[^>]*href=["']?javascript:[^"'>]*["']?[^>]*>(.*?)<\/a>/gi, '$1')
      .replace(/<img\b[^>]*>/gi, '')
      .replace(/onerror\s*=\s*["'][^"']*["']/gi, '')
      .replace(/onload\s*=\s*["'][^"']*["']/gi, '')
      .replace(/ontoggle\s*=\s*["'][^"']*["']/gi, '')
      .replace(/javascript:[^\s"'>]*/gi, '');
  }
}
