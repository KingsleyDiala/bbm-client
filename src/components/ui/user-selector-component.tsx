import cn from '@/utils/class-names';
import { truncateTextAbruptly } from '@/utils/trucate-text';
import { Avatar, Select, SelectItem } from '@heroui/react';
import { Key } from '@react-types/shared';
import React from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';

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
  disabledKeys?: string[];
  placeholder?: string;
  isLoading?: boolean;
  classname?: string;
  isReadonly?: boolean;
  emptyContent?: React.ReactNode;
}
const UserSelectorComponent: React.FC<UserSelectorComponentProps> = (props) => {
  const { t } = useCommonTranslation();
  const [isOpen, setIsOpen] = React.useState(false);
  const selectedKeys: Key[] = React.useMemo(() => {
    // If no options or no defaultSelectedKey, return empty array
    if (!props.options?.length || !props.defaultSelectedKey) {
      return [];
    }

    // Helper to check if a key is disabled
    const isDisabled = (key: Key) =>
      props.disabledKeys?.includes(String(key)) || false;

    // Handle single key (string or number)
    if (
      typeof props.defaultSelectedKey === 'string' ||
      typeof props.defaultSelectedKey === 'number'
    ) {
      const key = props.defaultSelectedKey;
      const isKeyPresent = props.options.some((option) => option.key === key);
      // If key is present and not disabled, return it; otherwise, return []
      return isKeyPresent && !isDisabled(key) ? [key] : [];
    }

    // Handle iterable (e.g., array of keys)
    if (
      props.options.length &&
      Symbol.iterator in Object(props.defaultSelectedKey)
    ) {
      const defaultKeys = Array.from(props.defaultSelectedKey as Iterable<Key>);
      // Filter to include only keys that exist in options and are not disabled
      const existingKeys = defaultKeys.filter(
        (key) =>
          props.options?.some((option) => option.key === key) &&
          !isDisabled(key)
      );
      return existingKeys; // Return only existing and non-disabled keys
    }

    // Fallback for unexpected cases
    return [];
  }, [props.defaultSelectedKey, props.options, props.disabledKeys]);

  React.useEffect(() => {
    if (props.disabledKeys && props.value && props.options) {
      props.options?.forEach((option) => {
        if (props.disabledKeys?.includes(option.id.toString())) {
          props.onChange(undefined);
        }
      });
    }
  }, [props.disabledKeys, props.options]);

  return (
    <Select
      disabled={props.isReadonly}
      isDisabled={props.isDisabled}
      errorMessage={props.errorMessage}
      onOpenChange={setIsOpen}
      onBlur={props.onBlur}
      label={props.label}
      disabledKeys={props.disabledKeys}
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
      className={cn('w-full', props.classname)}
      isLoading={props.isLoading}
      classNames={{
        listboxWrapper: 'max-h-[400px]',
        label: cn('!text-gray-500 z-auto'),
        base: 'text-gray-600',
        selectorIcon: `dark:text-gray-600 text-black`,
        popoverContent: 'rounded-md bg-white  dark:bg-gray-50 drop-shadow-xl',
        value: `!text-gray-700`,
        errorMessage: 'text-red-600 dark:text-red-600',
        trigger: ` ${cn(
          '!hover:border-[1.5px] focus:!border-primary h-11 rounded-[8px] hover:!border-primary border-1 dark:border-1 dark:border-gray-300',
          isOpen && '!border-primary !border-2'
        )}`,
      }}
      items={props.options}
      aria-label={props.label ?? props.placeholder ?? t('select')}
      placeholder={props.placeholder || t('select')}
      listboxProps={{
        emptyContent: props.emptyContent ?? t('noData'),
        itemClasses: {
          base: [
            'rounded-md',
            '!outline-none',
            '!ring-0',
            '!border-0',
            '!shadow-none',
            'focus:!outline-none',
            'focus:!ring-0',
            'focus:!border-0',
            'focus-visible:!outline-none',
            'focus-visible:!ring-0',
            'focus-visible:!border-0',
            'data-[focus=true]:!outline-none',
            'data-[focus=true]:!ring-0',
            'data-[focus=true]:!border-0',
            'data-[focus-visible=true]:!outline-none',
            'data-[focus-visible=true]:!ring-0',
            'data-[focus-visible=true]:!border-0',
            'data-[hover=true]:!outline-none',
            'data-[hover=true]:!ring-0',
            'data-[hover=true]:!border-0',
            'dark:data-[hover=true]:bg-gray-200',
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:bg-default-100',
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
            {item.data?.avatar && (
              <Avatar
                alt={item.data?.name}
                className="flex-shrink-0"
                size="sm"
                src={item.data?.avatar}
              />
            )}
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
            {user.avatar && (
              <Avatar
                alt={user.name}
                className="flex-shrink-0"
                size="sm"
                src={user.avatar}
              />
            )}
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
