export function underscoreToCamelCase(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return obj; // Return date and decimal values as-is
  }

  if (Array.isArray(obj)) {
    return obj.map(underscoreToCamelCase);
  }

  return Object.keys(obj).reduce((acc: any, key: string) => {
    const camelCaseKey = key.replace(/_([a-z])/g, (_, char) =>
      char.toUpperCase()
    );
    const value = obj[key];

    acc[camelCaseKey] = underscoreToCamelCase(value);

    return acc;
  }, {});
}
