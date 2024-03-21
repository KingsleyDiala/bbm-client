
export function camelCaseToUnderscore(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return obj; // Return date and decimal values as-is
  }

  if (Array.isArray(obj)) {
    return obj.map(camelCaseToUnderscore);
  }

  return Object.keys(obj).reduce((acc: any, key: string) => {
    const underscoreKey = key.replace(
      /[A-Z]/g,
      (match) => `_${match.toLowerCase()}`
    );
    const value = obj[key];

    acc[underscoreKey] = camelCaseToUnderscore(value);

    return acc;
  }, {});
}