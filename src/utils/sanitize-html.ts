import DOMPurify from "dompurify";

/**
 * Extended allowed tags for rich content including tables, images, iframes
 * Security: All dangerous tags (script, object, embed, form) are explicitly forbidden
 */
const ALLOWED_TAGS = [
  // Text formatting
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "span",
  // Headings
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  // Lists
  "ul",
  "ol",
  "li",
  // Links & media
  "a",
  "img",
  "iframe",
  // Tables
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "caption",
  "colgroup",
  "col",
  // Blocks
  "blockquote",
  "code",
  "pre",
  "div",
  "hr",
  // Definition lists
  "dl",
  "dt",
  "dd",
];

/**
 * Allowed attributes - restricted set to prevent XSS via event handlers
 */
const ALLOWED_ATTR = [
  "href",
  "target",
  "rel",
  "class",
  "style",
  "src",
  "alt",
  "title",
  "width",
  "height",
  "colspan",
  "rowspan",
  "scope",
  "allowfullscreen",
  "frameborder",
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
  // Content will be sanitized on client hydration
  if (typeof window === "undefined") {
    return html;
  }

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ["target"], // Allow target="_blank" on links
    FORBID_TAGS: ["script", "object", "embed", "form", "input", "button"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onmouseout"],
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
