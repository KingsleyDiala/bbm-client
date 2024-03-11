type SelectOption = {
  label: string;
  value: string;
};

export function getSelectOptionsByName(data: any[]): SelectOption[] {
  return data.map((item) => {
    return { label: item.name, value: item.name };
  });
};

export function getSelectOptionsByID(data: any[]): SelectOption[] {
  return data.map((item) => {
    return { label: item.name, value: item.id };
  });
};