import Select, { SelectProps } from '../ui/select-dropdown';

export default function BranchField({
  placeholder = 'Filiale auswählen',
  ...props
}: SelectProps) {
  return (
    <Select
      withChips
      multiple
      selectionMode='multiple'
      aria-labelledby="branch-filter"
      placeholder={placeholder}
      className="h-9 min-w-[150px] max-w-[344px]"
      {...props}
    />
  );
}
