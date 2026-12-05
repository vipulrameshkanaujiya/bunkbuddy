
import DOMPurify from 'dompurify';

export class HtmlSanitizer {
  public static sanitize(input: string): string {
    if (!input) return '';

    if (typeof DOMPurify?.sanitize === 'function') {
      return DOMPurify.sanitize(input, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'span', 'p'],
        ALLOWED_ATTR: ['class'],
      });
    }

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
