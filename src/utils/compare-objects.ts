import _ from 'lodash';

export default function compareObjects<T extends object>(
  original: T,
  updated: T
): Partial<T> {
  const changedValues: Partial<T> = {};

  for (const key in original) {
    if (_.isObject(original[key]) && _.isObject(updated[key])) {
      if (!_.isEqual(original[key], updated[key])) {
        changedValues[key as keyof T] = updated[key];
      }
    } else if (_.isDate(original[key]) && _.isDate(updated[key])) {
      if (
        (original[key] as Date).getTime() !== (updated[key] as Date).getTime()
      ) {
        changedValues[key as keyof T] = updated[key];
      }
    } else {
      if (original[key] !== updated[key]) {
        changedValues[key as keyof T] = updated[key];
      }
    }
  }

  // Include keys present in updated but missing from original (new fields)
  for (const key in updated) {
    if (!(key in original) && updated[key] !== undefined && updated[key] !== '') {
      changedValues[key as keyof T] = updated[key];
    }
  }

  return changedValues;
}
