import { Editor } from '@tiptap/react';
import { NodeSelection } from '@tiptap/pm/state';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function for merging class names
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Parse keyboard shortcut keys for display
 */
export function parseShortcutKeys(shortcut: string): string[] {
  return shortcut.split('+').map((key) => key.trim());
}

/**
 * Check if an extension is available in the editor
 */
export function isExtensionAvailable(
  editor: Editor,
  extensionName: string
): boolean {
  return editor.extensionManager.extensions.some(
    (extension) => extension.name === extensionName
  );
}

/**
 * Check if a specific node type is selected
 */
export function isNodeTypeSelected(
  editor: Editor,
  nodeType: string | string[]
): boolean {
  const { state } = editor;
  const { selection } = state;

  if (selection instanceof NodeSelection) {
    const nodeTypes = Array.isArray(nodeType) ? nodeType : [nodeType];
    return nodeTypes.includes(selection.node.type.name);
  }

  return false;
}

/**
 * Focus the next node in the editor
 */
export function focusNextNode(editor: Editor): void {
  const { state } = editor;
  const { selection } = state;

  if (selection instanceof NodeSelection) {
    const pos = selection.from + 1;
    if (pos < state.doc.content.size) {
      editor.commands.focus(pos);
    }
  }
}

/**
 * Check if a position is valid in the document
 */
export function isValidPosition(editor: Editor, pos: number): boolean {
  const { state } = editor;
  return pos >= 0 && pos <= state.doc.content.size;
}
