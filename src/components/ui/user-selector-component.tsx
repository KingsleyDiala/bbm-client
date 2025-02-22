import cn from '@/utils/class-names';
import { truncateTextAbruptly } from '@/utils/trucate-text';
import { Avatar, Select, SelectItem } from '@heroui/react';
import { Key } from '@react-types/shared';
import React from 'react';

interface UserSelectorComponentProps {
  onChange: (value: string | string[] | undefined) => void;
  value: string | string[] | undefined;
  options:
    | {
        name: string;
        avatar: string;
        email: string;
        id: string | number;
        key: string | number;
      }[]
    | undefined;
  defaultSelectedKey?: string | number | (string | number)[] | undefined;
  selectionMode?: 'single' | 'multiple' | 'none';
  truncateEmail?: boolean;
  truncateEmailMax?: number;
  onBlur?: ((e: React.FocusEvent<Element, Element>) => void) | undefined;
  label?: string;
  errorMessage?: string;
  isDisabled?: boolean;
}
const UserSelectorComponent: React.FC<UserSelectorComponentProps> = (props) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const selectedKeys: 'all' | Iterable<Key> | undefined = React.useMemo(() => {
    if (props.options?.length && props.defaultSelectedKey) {
      if (
        typeof props.defaultSelectedKey === 'string' ||
        typeof props.defaultSelectedKey === 'number'
      ) {
        return [props.defaultSelectedKey];
      } else {
        return props.defaultSelectedKey;
      }
    } else {
      return [];
    }
  }, [props.defaultSelectedKey, props.options]);

  return (
    <Select
      isDisabled={props.isDisabled}
      errorMessage={props.errorMessage}
      onOpenChange={setIsOpen}
      onBlur={props.onBlur}
      label={props.label}
      value={props.value}
      onChange={(value) => {
        if (value.target.value) {
          if (props.selectionMode === 'multiple') {
            props.onChange(value.target.value.split(','));
          } else {
            props.onChange(value.target.value);
          }
        } else {
          props.onChange(undefined);
        }
      }}
      selectionMode={props.selectionMode ?? 'single'}
      className="w-full"
      classNames={{
        listboxWrapper: 'max-h-[400px]',
        label: cn('!text-gray-500 z-auto'),
        base: 'text-gray-600',
        selectorIcon: `dark:text-gray-600 text-black`,
        popoverContent: 'rounded-md bg-white  dark:bg-gray-100 drop-shadow-xl',
        value: `!text-gray-700`,
        errorMessage: 'text-red-600 dark:text-red-600',
        trigger: ` ${cn(
          '!hover:border-[1.5px] focus:!border-primary h-11 rounded-[8px] hover:!border-primary border-1 dark:border-1 dark:border-gray-300',
          isOpen && '!border-primary !border-2'
        )}`,
      }}
      items={props.options}
      aria-label="Instructors"
      placeholder="auswählen"
      listboxProps={{
        itemClasses: {
          base: [
            'rounded-md',
            'dark:data-[hover=true]:bg-default-50',
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:bg-default-50',
          ],
        },
      }}
      popoverProps={{
        classNames: {
          base: 'before:bg-default-200',
          content:
            'p-0 border-small border-divider bg-background rounded-[8px]',
        },
      }}
      renderValue={(items) => {
        return items.map((item) => (
          <div key={item.key} className="flex items-center gap-2">
            <Avatar
              alt={item.data?.name}
              className="flex-shrink-0"
              size="sm"
              src={item.data?.avatar}
            />
            <div className="flex flex-col">
              <span>{item.data?.name}</span>
              <span className="text-tiny text-default-500">
                {item.data?.email}
              </span>
            </div>
          </div>
        ));
      }}
      variant="bordered"
      labelPlacement="outside"
      selectedKeys={selectedKeys}
    >
      {(user) => (
        <SelectItem key={user.id} textValue={user.name}>
          <div className="flex items-center gap-2">
            <Avatar
              alt={user.name}
              className="flex-shrink-0"
              size="sm"
              src={user.avatar}
            />
            <div className="flex flex-col">
              <span className="text-small">{user.name}</span>
              <span className="text-tiny text-default-400">
                {props.truncateEmail
                  ? truncateTextAbruptly(
                      user.email,
                      props.truncateEmailMax ? props.truncateEmailMax : 30
                    )
                  : user.email}
              </span>
            </div>
          </div>
        </SelectItem>
      )}
    </Select>
  );
};

export default UserSelectorComponent;
