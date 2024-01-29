export function convertToDecimalPlaces(number: any, decimalPlaces = 2) {
  // Check if the input is a number or string of numbers throw an error if not
  if (typeof number !== 'string' && typeof number !== 'number') {
    throw new Error('Input is not a string or number');
  }
  // Ensure that the input is a valid number
  // Convert the string to a number using parseFloat
  let value: number;

  if (typeof number === 'string') {
    value = parseFloat(number);
  } else {
    value = number;
  }

  // Use toFixed to round to two decimal places and convert to a string
  const result = value.toFixed(decimalPlaces);

  // Check if the result has ".00" and convert it to a string
  // This is to handle cases where the original number is an integer
  return result.includes('.00') ? result : parseFloat(result);
};
