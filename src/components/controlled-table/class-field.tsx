import React from 'react';
import Select from '../ui/select-dropdown';
import useClassStore from 'store/fs-manager/class-store';
import { IFilterCriteria } from '@/hooks/use-table';

type ClassOptions = {
  value: string;
  name: string;
  label: string;
  category: string;
}[];

type SelectedClass = {
  value: string;
  name: string;
  label: string;
  category: string;
}[];

interface IClassField {
  placeholder?: string;
  classOptions: ClassOptions;
  filters: { [key: string]: any };
  withSections: boolean;
  withChips: boolean;
  selectionMode: string;
  selectedClass: SelectedClass;
  setSelectedClass: (value: React.SetStateAction<SelectedClass>) => void;
  isMediumScreen: boolean;
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
}

const ClassField: React.FC<IClassField> = ({
  placeholder = 'Klasse auswählen',
  ...props
}) => {
  const classStore = useClassStore();
  return (
    <div className="w-auto">
      <Select
        placeholder={placeholder}
        aria-label="class-select-filter"
        options={props.classOptions}
        value={props.filters['class']?.value}
        withSection={props.withSections}
        withChips={props.withChips}
        selectionMode="multiple"
        selectedKeys={props.selectedClass.map((x) => x.value)}
        onChange={(value) => {
          const selectedClasses = (value as string[]).map(
            (id) => classStore?.classes?.find((item) => item.id === id)
          );
          const query = selectedClasses.map((item) => item?.name);
          props.setSelectedClass(
            props.classOptions.filter((item) =>
              (value as string[]).includes(item.value)
            )
          );
          props.updateFilter('class', query, 'array');
        }}
        {...(props.isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
        name="student-filter-class"
      />
    </div>
  );
};

export default ClassField;
