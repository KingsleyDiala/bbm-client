type SelectOption = {
  name: string;
  value: string;
  category?: string;
};

export function getSelectOptions(
  data: any[],
  labelKey: string,
  valueKey: string,
  category?: string
): SelectOption[] {
  return data.map((item) => {
    return {
      name: item[labelKey],
      value: item[valueKey],
      category: category && item[category],
    };
  });
}

export function getPersonSelectOptions(
  data: any[],
  firstName: string,
  lastName: string,
  valueKey: string,
  category?: string
): SelectOption[] {
  return data.map((item) => {
    return {
      name: `${item[firstName]} ${item[lastName]}`,
      value: item[valueKey],
      category: category && item[category],
    };
  });
}
