/**
 * Ensures a phone number is in proper international format with + prefix.
 * Strips all non-digit characters and prepends +.
 *
 * @example
 * formatPhoneForApi('491234567890')       // '+491234567890'
 * formatPhoneForApi('+49 (1234) 567890')  // '+491234567890'
 * formatPhoneForApi('')                   // ''
 * formatPhoneForApi(undefined)            // ''
 */
export function formatPhoneForApi(
  phone: string | undefined | null
): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return `+${digits}`;
}
