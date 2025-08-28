/**
 * i18n constants that can be safely imported on both client and server
 * This file contains only static values and doesn't initialize i18n
 */

export const languages = ['de', 'en'] as const;
export const defaultLanguage = 'de' as const;

export type Language = (typeof languages)[number];
