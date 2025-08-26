'use client';

import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';

interface I18nProviderProps {
  children: React.ReactNode;
}

/**
 * Simplified i18n Provider for Client Components
 * 
 * This provider only handles client-side translation context.
 * Server Components use their own translation utilities from @/lib/server-translations
 * which don't require this provider or React context.
 * 
 * Architecture:
 * - Client Components: Use translation hooks (useCommonTranslation, etc.) via this provider
 * - Server Components: Use async translation functions (getCommonTranslation, etc.) directly
 */
export default function I18nProvider({ children }: I18nProviderProps) {
  // Simple provider - no need for complex initialization since server components
  // handle their own translations independently
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
