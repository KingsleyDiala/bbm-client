import { Node, mergeAttributes } from '@tiptap/react';
import { ReactNodeViewRenderer } from '@tiptap/react';
import SignaturePlaceholderNodeView from './signature-placeholder-node-view';

export interface SignaturePlaceholderOptions {
  HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/react' {
  interface Commands<ReturnType> {
    signaturePlaceholder: {
      /**
       * Insert a signature placeholder
       */
      setSignaturePlaceholder: (options?: {
        type?:
          | 'student'
          | 'instructor'
          | 'guardian'
          | 'parent'
          | 'drivingSchool';
        width?: number;
        height?: number;
        label?: string;
      }) => ReturnType;
    };
  }
}

export const SignaturePlaceholderNode =
  Node.create<SignaturePlaceholderOptions>({
    name: 'signaturePlaceholder',

    group: 'block',

    atom: true,

    addOptions() {
      return {
        HTMLAttributes: {},
      };
    },

    addAttributes() {
      return {
        type: {
          default: 'student',
          parseHTML: (element: HTMLElement) =>
            element.getAttribute('data-type') || 'student',
          renderHTML: (attributes: Record<string, any>) => {
            return {
              'data-type': attributes.type,
            };
          },
        },
        width: {
          default: 150,
          parseHTML: (element: HTMLElement) =>
            parseInt(element.getAttribute('data-width') || '150'),
          renderHTML: (attributes: Record<string, any>) => {
            return {
              'data-width': attributes.width,
            };
          },
        },
        height: {
          default: 75,
          parseHTML: (element: HTMLElement) =>
            parseInt(element.getAttribute('data-height') || '75'),
          renderHTML: (attributes: Record<string, any>) => {
            return {
              'data-height': attributes.height,
            };
          },
        },
        label: {
          default: null,
          parseHTML: (element: HTMLElement) =>
            element.getAttribute('data-label'),
          renderHTML: (attributes: Record<string, any>) => {
            if (!attributes.label) {
              return {};
            }
            return {
              'data-label': attributes.label,
            };
          },
        },
      };
    },

    parseHTML() {
      return [
        {
          tag: 'div[data-signature-placeholder]',
        },
      ];
    },

    renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, any> }) {
      return [
        'div',
        mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
          'data-signature-placeholder': '',
          class: 'signature-placeholder',
        }),
      ];
    },

    addNodeView() {
      return ReactNodeViewRenderer(SignaturePlaceholderNodeView);
    },

    addCommands() {
      return {
        setSignaturePlaceholder:
          (options?: {
            type?:
              | 'student'
              | 'instructor'
              | 'guardian'
              | 'parent'
              | 'drivingSchool';
            width?: number;
            height?: number;
            label?: string;
          }) =>
          ({ commands }: { commands: any }) => {
            return commands.insertContent({
              type: this.name,
              attrs: options,
            });
          },
      };
    },
  });
