import DOMPurify from 'dompurify';

/**
 * Extended allowed tags for rich content including tables and images
 * Security: All dangerous tags (script, object, embed, form, iframe) are explicitly forbidden
 * Note: iframe removed to prevent CSP violations from empty/invalid srcs in templates
 */
const ALLOWED_TAGS = [
  // Text formatting
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'span',
  // Headings
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  // Lists
  'ul',
  'ol',
  'li',
  // Links & media
  'a',
  'img',
  // Tables
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'caption',
  'colgroup',
  'col',
  // Blocks
  'blockquote',
  'code',
  'pre',
  'div',
  'hr',
  // Definition lists
  'dl',
  'dt',
  'dd',
];

/**
 * Allowed attributes - restricted set to prevent XSS via event handlers
 */
const ALLOWED_ATTR = [
  'href',
  'target',
  'rel',
  'class',
  'style',
  'src', // For img tags
  'alt',
  'title',
  'width',
  'height',
  'colspan',
  'rowspan',
  'scope',
];

/**
 * Sanitizes HTML string to prevent XSS attacks
 * Uses DOMPurify with extended configuration for rich content
 *
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string safe for rendering
 *
 * @example
 * // Safe to use with dangerouslySetInnerHTML
 * <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(userContent) }} />
 */
export function sanitizeHtml(html: string): string {
  // SSR fallback - DOMPurify requires window/document
  // Return empty string during SSR to prevent unsanitized HTML from being rendered
  // Content will be properly sanitized and rendered on client hydration
  if (typeof window === 'undefined') {
    return '';
  }

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target'], // Allow target="_blank" on links
    FORBID_TAGS: [
      'script',
      'object',
      'embed',
      'form',
      'input',
      'button',
      'iframe',
    ],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onmouseout'],
  });
}

/**
 * Creates a safe markup object for React's dangerouslySetInnerHTML
 * Convenience wrapper that sanitizes HTML and returns the expected format
 *
 * @param html - Raw HTML string to sanitize
 * @returns Object with __html property containing sanitized HTML
 *
 * @example
 * // Replace unsafe patterns:
 * // Before: dangerouslySetInnerHTML={{ __html: content }}
 * // After:  dangerouslySetInnerHTML={createSafeMarkup(content)}
 */
export function createSafeMarkup(html: string): { __html: string } {
  return { __html: sanitizeHtml(html) };
}
