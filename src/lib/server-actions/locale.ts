'use server';

import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, LOCALE_COOKIE_MAX_AGE } from '@/utils/cookies';
import { type SupportedLocale } from '@/utils/translation-helpers';
import { languages } from '../i18n-constants';

/**
 * Server action to set the user's locale preference
 */
export async function setLocaleCookie(locale: SupportedLocale) {
  // Validate locale
  const validLocales: readonly string[] = languages;
  if (!validLocales.includes(locale)) {
    throw new Error('Invalid locale');
  }

  const cookieStore = await cookies();

  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: '/',
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: 'lax',
    httpOnly: false, // Allow client-side access
  });
}

/**
 * Server action to get the user's locale preference
 */
export async function getLocaleCookie(): Promise<SupportedLocale> {
  const cookieStore = await cookies();
  const locale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;

  const validLocales: readonly string[] = languages;
  if (locale && validLocales.includes(locale)) {
    return locale as SupportedLocale;
  }

  return 'de'; // Default fallback
}
