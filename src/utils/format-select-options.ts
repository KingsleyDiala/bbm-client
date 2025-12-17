type SelectOption = {
  name: string;
  value: string;
  label?: string;
  category?: string;
  avatar?: string;
  email?: string;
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
      label: item[labelKey],
      ...(category && { category: item[category] }),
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
      label: `${item[firstName]} ${item[lastName]}`,
      ...(category && { category: item[category] }),
      ...(item.email && { email: item.email }),
      ...(item.image?.url && { avatar: item.image.url }),
    };
  });
}
