import { Mark } from '@tiptap/react';

export interface PlaceholderMarkOptions {
  HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/react' {
  interface Commands<ReturnType> {
    placeholderMark: {
      /**
       * Set a placeholder mark
       */
      setPlaceholderMark: (attributes: { name: string }) => ReturnType;
      /**
       * Toggle a placeholder mark
       */
      togglePlaceholderMark: (attributes: { name: string }) => ReturnType;
      /**
       * Unset a placeholder mark
       */
      unsetPlaceholderMark: () => ReturnType;
    };
  }
}

/**
 * PlaceholderMark extension for TipTap
 *
 * This extension creates inline placeholders that can be styled and managed
 * as marks (similar to bold/italic). This matches the existing data structure
 * where placeholders are stored as marks with a 'name' attribute.
 *
 * Usage:
 * - Text like "{{student.name}}" will be automatically detected and marked
 * - Marks can be applied to text with formatting (bold, italic, etc.)
 * - Compatible with existing JSON data structure
 */
export const PlaceholderMark = Mark.create<PlaceholderMarkOptions>({
  name: 'placeholder',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      name: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-placeholder-name'),
        renderHTML: (attributes: any) => {
          if (!attributes.name) {
            return {};
          }
          return {
            'data-placeholder-name': attributes.name,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-placeholder-name]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, any> }) {
    return [
      'span',
      {
        ...this.options.HTMLAttributes,
        ...HTMLAttributes,
        class: 'placeholder-mark',
      },
      0,
    ];
  },

  addCommands() {
    return {
      setPlaceholderMark:
        (attributes: { name: string }) =>
        ({ commands }: any) => {
          return commands.setMark(this.name, attributes);
        },
      togglePlaceholderMark:
        (attributes: { name: string }) =>
        ({ commands }: any) => {
          return commands.toggleMark(this.name, attributes);
        },
      unsetPlaceholderMark:
        () =>
        ({ commands }: any) => {
          return commands.unsetMark(this.name);
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      // Allow users to easily create placeholders with Ctrl/Cmd + Shift + P
      'Mod-Shift-p': () => {
        const variable = prompt(
          'Enter variable name (e.g., student.first_name):'
        );
        if (variable && variable.trim()) {
          const name = variable.trim();
          // Insert the placeholder text with the mark
          const text = `{{${name}}}`;
          return this.editor
            .chain()
            .insertContent(text)
            .setTextSelection({
              from: this.editor.state.selection.from - text.length,
              to: this.editor.state.selection.from,
            })
            .setPlaceholderMark({ name })
            .run();
        }
        return false;
      },
    };
  },
});
