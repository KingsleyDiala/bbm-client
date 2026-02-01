/**
 * Formats a number as currency with support for different locales and currencies.
 *
 * @param value - The numeric value to format
 * @param currency - The currency code (default: 'EUR')
 * @param locale - The locale for formatting (default: 'de-DE')
 * @returns Formatted currency string (e.g., "1.234,56 €")
 */
export function formatCurrency(
  value: number,
  currency = 'EUR',
  locale = 'de-DE'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);
}

/**
 * Formats a number with decimal places without currency symbol.
 * Useful for displaying values where the currency symbol is added separately.
 *
 * @param value - The numeric value to format
 * @param locale - The locale for formatting (default: 'de-DE')
 * @param minDecimals - Minimum number of decimal places (default: 2)
 * @param maxDecimals - Maximum number of decimal places (default: 2)
 * @returns Formatted number string (e.g., "1.234,56")
 */
export function formatCurrencyValue(
  value: number,
  locale = 'de-DE',
  minDecimals = 2,
  maxDecimals = 2
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}
