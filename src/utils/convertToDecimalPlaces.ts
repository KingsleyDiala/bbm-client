/**
 * Converts a number to a string with specified decimal places.
 * Always returns a string for consistent display formatting.
 *
 * @param number - The number to convert (string or number)
 * @param decimalPlaces - Number of decimal places (default: 2)
 * @returns Formatted string with fixed decimal places
 */
export function convertToDecimalPlaces(
  number: string | number | null | undefined,
  decimalPlaces = 2
): string {
  // Handle null/undefined - return '0.00' as default
  if (number === null || number === undefined) {
    return (0).toFixed(decimalPlaces);
  }

  // Check if the input is a number or string
  if (typeof number !== 'string' && typeof number !== 'number') {
    throw new Error('Input is not a string or number');
  }

  // Convert to number
  const value = typeof number === 'string' ? parseFloat(number) : number;

  // Handle NaN case
  if (isNaN(value)) {
    return (0).toFixed(decimalPlaces);
  }

  // Always return string with fixed decimal places
  return value.toFixed(decimalPlaces);
}
