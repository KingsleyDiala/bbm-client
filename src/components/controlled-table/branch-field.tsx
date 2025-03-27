import Select, { SelectProps } from '../ui/select-dropdown';

export default function BranchField({ ...props }: SelectProps) {
  return (
    <Select
      withChips
      multiple
      selectionMode="multiple"
      className="h-9 min-w-[150px]"
      {...props}
    />
  );
}
