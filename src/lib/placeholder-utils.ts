import type { JSONContent } from '@tiptap/react';

/**
 * Regex to match Handlebars placeholders like {{variable}}, {{student.first_name}}, etc.
 * Excludes block helpers like {{#if}}, {{/if}}, {{#each}}, etc.
 */
const PLACEHOLDER_REGEX = /\{\{(?!\s*[#\/])\s*([^}]+?)\s*\}\}/g;

/**
 * Regex to match Handlebars block helpers and conditionals
 * These should be preserved as plain text for backend processing
 */
const HANDLEBARS_BLOCK_REGEX = /\{\{[#\/][^}]+\}\}/g;

/**
 * Convert HTML content with {{ }} placeholders to TipTap JSON format
 * @param htmlContent - HTML string containing {{ }} placeholders
 * @returns TipTap JSON content with placeholder nodes
 */
export function preprocessTemplateContent(htmlContent: string): JSONContent {
  // First, protect Handlebars block helpers by replacing them with placeholders
  const protectedBlocks: string[] = [];
  const protectedContent = htmlContent.replace(
    HANDLEBARS_BLOCK_REGEX,
    (match) => {
      const index = protectedBlocks.length;
      protectedBlocks.push(match);
      return `__HANDLEBARS_BLOCK_${index}__`;
    }
  );

  // Split content by placeholders while preserving the text
  const parts = protectedContent.split(PLACEHOLDER_REGEX);
  const content: JSONContent = {
    type: 'doc',
    content: [],
  };

  let currentParagraph: JSONContent = {
    type: 'paragraph',
    content: [],
  };

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (i % 2 === 0) {
      // Even indices are text content
      if (part) {
        // Restore protected Handlebars blocks
        const restoredText = part.replace(
          /__HANDLEBARS_BLOCK_(\d+)__/g,
          (_, index) => {
            return protectedBlocks[parseInt(index)];
          }
        );

        // Split by line breaks to create paragraphs
        const lines = restoredText.split(/\n/);

        lines.forEach((line, lineIndex) => {
          if (line.trim()) {
            currentParagraph.content!.push({
              type: 'text',
              text: line,
            });
          }

          // Add paragraph and start new one for line breaks (except last line)
          if (lineIndex < lines.length - 1) {
            if (currentParagraph.content!.length > 0) {
              content.content!.push(currentParagraph);
            }
            currentParagraph = {
              type: 'paragraph',
              content: [],
            };
          }
        });
      }
    } else {
      // Odd indices are placeholder variables
      const variable = part.trim();
      if (variable) {
        currentParagraph.content!.push({
          type: 'placeholder',
          attrs: {
            variable,
          },
        });
      }
    }
  }

  // Add the last paragraph if it has content
  if (currentParagraph.content!.length > 0) {
    content.content!.push(currentParagraph);
  }

  // Ensure we have at least one paragraph
  if (content.content!.length === 0) {
    content.content!.push({
      type: 'paragraph',
      content: [],
    });
  }

  return content;
}

/**
 * Convert TipTap JSON content back to HTML with placeholders for backend processing
 * @param jsonContent - TipTap JSON content
 * @returns HTML string with {{ }} placeholders restored
 */
export function postprocessTemplateContent(jsonContent: JSONContent): string {
  if (!jsonContent.content) return '';

  const processNode = (node: JSONContent): string => {
    switch (node.type) {
      case 'doc':
        return node.content?.map(processNode).join('') || '';

      case 'paragraph':
        const content = node.content?.map(processNode).join('') || '';
        return content ? `<p>${content}</p>` : '<p></p>';

      case 'heading':
        const level = node.attrs?.level || 1;
        const headingContent = node.content?.map(processNode).join('') || '';
        return `<h${level}>${headingContent}</h${level}>`;

      case 'text':
        return node.text || '';

      case 'placeholder':
        const variable = node.attrs?.variable || 'variable';
        return `{{${variable}}}`;

      case 'hardBreak':
        return '<br>';

      case 'bulletList':
        const bulletItems = node.content?.map(processNode).join('') || '';
        return `<ul>${bulletItems}</ul>`;

      case 'orderedList':
        const orderedItems = node.content?.map(processNode).join('') || '';
        return `<ol>${orderedItems}</ol>`;

      case 'listItem':
        const itemContent = node.content?.map(processNode).join('') || '';
        return `<li>${itemContent}</li>`;

      case 'blockquote':
        const quoteContent = node.content?.map(processNode).join('') || '';
        return `<blockquote>${quoteContent}</blockquote>`;

      case 'codeBlock':
        const codeContent = node.content?.map(processNode).join('') || '';
        return `<pre><code>${codeContent}</code></pre>`;

      case 'table':
        const tableContent = node.content?.map(processNode).join('') || '';
        return `<table>${tableContent}</table>`;

      case 'tableRow':
        const rowContent = node.content?.map(processNode).join('') || '';
        return `<tr>${rowContent}</tr>`;

      case 'tableCell':
        const cellContent = node.content?.map(processNode).join('') || '';
        return `<td>${cellContent}</td>`;

      case 'tableHeader':
        const headerContent = node.content?.map(processNode).join('') || '';
        return `<th>${headerContent}</th>`;

      default:
        // For unknown nodes, try to process their content if they have any
        if (node.content) {
          return node.content.map(processNode).join('');
        }
        return '';
    }
  };

  return processNode(jsonContent);
}

/**
 * Extract all placeholder variables from content
 * @param content - HTML or text content
 * @returns Array of unique variable names
 */
export function extractPlaceholders(content: string): string[] {
  const placeholders = new Set<string>();
  let match;

  // Reset regex lastIndex to ensure clean matching
  PLACEHOLDER_REGEX.lastIndex = 0;

  while ((match = PLACEHOLDER_REGEX.exec(content)) !== null) {
    const variable = match[1]?.trim();
    if (variable) {
      placeholders.add(variable);
    }
  }

  return Array.from(placeholders).sort();
}

/**
 * Validate placeholder syntax
 * @param variable - Variable name to validate
 * @returns True if valid, false otherwise
 */
export function validatePlaceholderVariable(variable: string): boolean {
  // Allow alphanumeric, dots, underscores, and hyphens
  const validPattern = /^[a-zA-Z][a-zA-Z0-9._-]*$/;
  return validPattern.test(variable);
}
