/**
 * Email Template Selection Atom
 * Used to pass selected template data between the templates page and compose page
 * Replaces localStorage-based approach for cross-page state
 */

import { atom } from 'jotai';

export interface SelectedTemplateData {
  id: string;
  name: string;
  subject?: string;
  body_html?: string;
}

/**
 * Atom to store the selected template when navigating from templates to compose.
 * Set on the templates page, consumed and cleared on the compose page.
 */
export const selectedEmailTemplateAtom = atom<SelectedTemplateData | null>(null);
