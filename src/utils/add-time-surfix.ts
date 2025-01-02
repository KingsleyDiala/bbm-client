const addTimeSuffix = (time: string, suffix: 'Uhr' | 'AM/PM' | ''): string => {
  if (!time) return '';
  if (suffix === 'Uhr') return `${time} Uhr`;
  return time; // For AM/PM, the suffix is usually built into the formatted string
};

export default addTimeSuffix;
