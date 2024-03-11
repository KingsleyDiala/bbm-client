type SelectOption = {
  label: string;
  value: string;
};

export function getSelectOptions(data: any[], labelKey: string, valueKey: string): SelectOption[] {
  return data.map((item) => {
    return { label: item[labelKey], value: item[valueKey] };
  });
};