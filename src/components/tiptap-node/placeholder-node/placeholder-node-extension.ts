import { mergeAttributes } from '@tiptap/react';
import { Highlight } from '@tiptap/extension-highlight';

// Create a custom placeholder extension based on Highlight
export const PlaceholderNode = Highlight.extend({
  name: 'placeholder',

  addAttributes() {
    return {
      name: {
        default: '',
        parseHTML: (element: HTMLElement) => element.getAttribute('data-name'),
        renderHTML: (attributes: any) => {
          if (!attributes.name) {
            return {};
          }
          return {
            'data-name': attributes.name,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-type="placeholder"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }: any) {
    return [
      'span',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-type': this.name,
        class: 'placeholder-chip',
        contenteditable: 'false',
      }),
      `{{${HTMLAttributes['data-name'] || ''}}}`,
    ];
  },
});

export default PlaceholderNode;
