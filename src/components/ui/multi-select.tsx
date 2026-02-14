'use client';

import {
  forwardRef,
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { PiMagnifyingGlass, PiX, PiInfo } from 'react-icons/pi';
import { HiOutlineSelector } from 'react-icons/hi';
import { Chip, Spinner } from '@heroui/react';
import { Avatar } from '@heroui/react';
import { Empty, SearchNotFoundIcon } from '@/components/ui/empty';
import { FieldError } from '@/components/ui/field-error';
import { useCommonTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import {
  type Placement,
  flip,
  shift,
  offset,
  autoUpdate,
  useFloating,
  FloatingPortal,
} from '@floating-ui/react';
import { useElementSize } from '@/hooks/use-element-size';
import CheckboxComponent from './checkbox-component';

const labelClasses = {
  size: {
    sm: 'text-xs mb-1',
    DEFAULT: 'text-sm mb-1.5',
    lg: 'text-sm mb-1.5',
    xl: 'text-base mb-2',
  },
};

const selectClasses = {
  base: 'flex items-center peer w-full transition duration-200',
  disabled: '!bg-gray-100 cursor-not-allowed !border-gray-200',
  error: '!border-red hover:!border-red focus:!border-red focus:!ring-red',
  size: {
    sm: 'px-2 py-1 text-xs h-8 leading-[32px]',
    DEFAULT: 'px-3 py-2 text-sm h-10 leading-[40px]',
    lg: 'px-4 py-2 text-base h-12 leading-[48px]',
    xl: 'px-5 py-2.5 text-base h-14 leading-[56px]',
  },
  rounded: {
    none: 'rounded-none',
    sm: 'rounded-sm',
    DEFAULT: 'rounded-md',
    lg: 'rounded-lg',
    pill: 'rounded-full',
  },
  variant: {
    active: {
      base: 'border bg-gray-0 focus:ring-[0.6px]',
      color: {
        DEFAULT:
          'border-gray-900 focus:border-gray-1000 focus:ring-gray-1000 text-gray-1000',
        primary:
          'border-primary focus:border-primary focus:ring-primary text-primary-dark',
        secondary:
          'border-secondary focus:border-secondary focus:ring-secondary text-secondary-dark',
        danger: 'border-red focus:border-red focus:ring-red text-red-dark',
        info: 'border-blue focus:border-blue focus:ring-blue text-blue-dark',
        success:
          'border-green focus:border-green focus:ring-green text-green-dark',
        warning:
          'border-orange focus:border-orange-dark focus:ring-orange-dark text-orange-dark',
      },
    },
    flat: {
      base: 'focus:ring-2 focus:bg-transparent border-0',
      color: {
        DEFAULT: 'bg-gray-200/70 focus:ring-gray-900/20 text-gray-1000',
        primary:
          'bg-primary-lighter/70 focus:ring-primary/30 text-primary-dark',
        secondary:
          'bg-secondary-lighter/70 focus:ring-secondary/30 text-secondary-dark',
        danger: 'bg-red-lighter/70 focus:ring-red/30 text-red-dark',
        info: 'bg-blue-lighter/70 focus:ring-blue/30 text-blue-dark',
        success: 'bg-green-lighter/70 focus:ring-green/30 text-green-dark',
        warning: 'bg-orange-lighter/80 focus:ring-orange/30 text-orange-dark',
      },
    },
    outline: {
      base: 'bg-transparent focus:ring-[0.6px] border border-gray-300',
      color: {
        DEFAULT:
          'hover:border-gray-1000 focus:border-gray-1000 focus:ring-gray-1000',
        primary: 'hover:border-primary focus:border-primary focus:ring-primary',
        secondary:
          'hover:border-secondary focus:border-secondary focus:ring-secondary',
        danger: 'hover:border-red focus:border-red focus:ring-red',
        info: 'hover:border-blue focus:border-blue focus:ring-blue',
        success: 'hover:border-green focus:border-green focus:ring-green',
        warning: 'hover:border-orange focus:border-orange focus:ring-orange',
      },
    },
    text: {
      base: 'border-0 focus:ring-2 bg-transparent',
      color: {
        DEFAULT: 'hover:text-gray-1000 focus:ring-gray-900/20',
        primary: 'hover:text-primary-dark focus:ring-primary/30 text-primary',
        secondary:
          'hover:text-secondary-dark focus:ring-secondary/30 text-secondary',
        danger: 'hover:text-red-dark focus:ring-red/30 text-red',
        info: 'hover:text-blue-dark focus:ring-blue/30 text-blue',
        success: 'hover:text-green-dark focus:ring-green/30 text-green',
        warning: 'hover:text-orange-dark focus:ring-orange/30 text-orange',
      },
    },
  },
};

const optionClasses = {
  base: 'relative cursor-pointer select-none py-2.5 px-5 text-gray-900 hover:bg-gray-100 transition-colors duration-150 rounded-md mx-1',
  withAvatar: 'py-3',
  active: 'bg-gray-100',
  selected: 'font-medium',
  disabled: 'cursor-not-allowed opacity-50',
};

const clearIconClasses = {
  base: 'inline-flex shrink-0 transform items-center justify-center rounded-full bg-gray-1000/30 backdrop-blur p-[1px] text-gray-0 transition-all duration-200 ease-in-out hover:bg-gray-1000 cursor-pointer',
  size: {
    sm: 'h-3.5 w-3.5',
    DEFAULT: 'h-4 w-4',
    lg: 'h-4 w-4',
    xl: 'h-[18px] w-[18px]',
  },
};

export type MultiSelectOption = {
  value: string | number;
  name: string;
  label?: React.ReactNode;
  disabled?: boolean;
  category?: string;
  avatar?: string;
  image?: string;
  email?: string;
  description?: string;
  [key: string]: unknown;
};

export type MultiSelectProps = {
  /** Options for select */
  options: MultiSelectOption[];
  /** Selected values */
  value?: (string | number)[];
  /** onChange handler */
  onChange: (value: (string | number)[]) => void;
  /** Whether the select is disabled */
  disabled?: boolean;
  /** Show loading spinner */
  isLoading?: boolean;
  /** Enable multiple selection mode (default: false) */
  multiple?: boolean;
  /** Set field label */
  label?: React.ReactNode;
  /** Set select placeholder text */
  placeholder?: string;
  /** The size of the component */
  size?: keyof typeof selectClasses.size;
  /** The rounded variants */
  rounded?: keyof typeof selectClasses.rounded;
  /** The variants of the component */
  variant?: keyof typeof selectClasses.variant;
  /** Change select color */
  color?: keyof (typeof selectClasses.variant)['outline']['color'];
  /** Add clearable option */
  clearable?: boolean;
  /** Enable search functionality */
  searchable?: boolean;
  /** Show checkboxes for each option */
  withCheckbox?: boolean;
  /** Show selected items as chips */
  withChips?: boolean;
  /** Enable sections/categories */
  withSection?: boolean;
  /** Clear event */
  onClear?: (event: React.MouseEvent) => void;
  /** Blur event - for form validation compatibility */
  onBlur?: () => void;
  /** Show error message */
  error?: string;
  /** Helper text */
  helperText?: React.ReactNode;
  /** Label class name */
  labelClassName?: string;
  /** Select field class name */
  selectClassName?: string;
  /** Options dropdown class name */
  dropdownClassName?: string;
  /** Error message class name */
  errorClassName?: string;
  /** Dropdown placement */
  placement?: Placement;
  /** Use input width for options container */
  useContainerWidth?: boolean;
  /** Search placeholder text */
  searchPlaceholder?: string;
  /** Empty search results message */
  emptyMessage?: string;
  /** Class name for the wrapper */
  className?: string;
  /** Display function for selected values */
  displayValue?: (values: MultiSelectOption[]) => React.ReactNode;
  /** Disable portal rendering - use this when MultiSelect is inside a modal to prevent focus issues */
  disablePortal?: boolean;
};

const MultiSelect = forwardRef<HTMLDivElement, MultiSelectProps>(
  function MultiSelect(
    {
      options,
      value = [],
      onChange,
      disabled = false,
      isLoading = false,
      multiple = false,
      label,
      placeholder,
      size = 'DEFAULT',
      rounded = 'DEFAULT',
      variant = 'outline',
      color = 'primary',
      clearable = false,
      searchable = false,
      withCheckbox = true,
      withChips = false,
      withSection = false,
      onClear,
      onBlur,
      error,
      helperText,
      labelClassName,
      selectClassName,
      dropdownClassName,
      errorClassName,
      placement = 'bottom-start',
      useContainerWidth = true,
      searchPlaceholder,
      emptyMessage,
      className,
      displayValue,
      disablePortal = false,
    },
    ref
  ) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const selectRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const hasInteracted = useRef(false);
    const [setSelectElement, { width: containerWidth }] =
      useElementSize<HTMLDivElement>();
    const { t } = useCommonTranslation();

    // Set default values using translations
    const finalPlaceholder = placeholder || t('select');
    const finalSearchPlaceholder = searchPlaceholder || t('search');
    const finalEmptyMessage = emptyMessage || t('emptyStates.noItemsFound');

    const { refs, floatingStyles } = useFloating({
      placement,
      open: isOpen,
      onOpenChange: setIsOpen,
      // Use absolute positioning when portal is disabled (inside modals)
      // This ensures coordinates are calculated relative to the positioned ancestor
      strategy: disablePortal ? 'absolute' : 'fixed',
      middleware: [
        offset(4),
        // Disable flip when portal is disabled (e.g. inside modals) to prevent
        // the dropdown from rendering above the input in constrained containers
        ...(disablePortal ? [] : [flip()]),
        shift({ padding: 8 }),
      ],
      whileElementsMounted: autoUpdate,
    });

    // Remove aria-hidden from the portal root to prevent accessibility warnings
    useEffect(() => {
      if (isOpen && refs.floating.current) {
        // Walk up the DOM tree to find the portal container
        let portalRoot = refs.floating.current.parentElement;
        while (
          portalRoot &&
          !portalRoot.hasAttribute('data-floating-ui-portal')
        ) {
          portalRoot = portalRoot.parentElement;
        }
        if (portalRoot?.hasAttribute('aria-hidden')) {
          portalRoot.removeAttribute('aria-hidden');
        }
      }
    }, [isOpen, refs.floating]);

    // Group options by category if sections are enabled
    const groupedOptions = useMemo(() => {
      if (!withSection) return null;
      const groups = options.reduce(
        (acc, option) => {
          const category = option.category || 'Other';
          acc[category] = acc[category] || [];
          acc[category].push(option);
          return acc;
        },
        {} as Record<string, MultiSelectOption[]>
      );
      return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    }, [options, withSection]);

    // Filter options based on search term
    const filteredOptions = useMemo(() => {
      let opts = options;
      if (searchable && searchTerm) {
        const term = searchTerm.toLowerCase();
        opts = options.filter((option) => {
          const searchableText = (
            option.name ||
            option.label?.toString() ||
            ''
          ).toLowerCase();
          return searchableText.includes(term);
        });
      }
      // Sort by name alphabetically
      return opts.sort((a, b) => a.name.localeCompare(b.name));
    }, [options, searchable, searchTerm]);

    // Get selected options
    const selectedOptions = useMemo(() => {
      return options.filter((opt) => value.includes(opt.value));
    }, [options, value]);

    // Check if value is empty
    const emptyValue = value.length === 0;

    // Handle option toggle
    const handleToggleOption = useCallback(
      (optionValue: string | number) => {
        if (disabled) return;

        if (multiple) {
          // Multiple selection mode
          const newValue = value.includes(optionValue)
            ? value.filter((v) => v !== optionValue)
            : [...value, optionValue];
          onChange(newValue);
        } else {
          // Single selection mode
          const newValue = value.includes(optionValue) ? [] : [optionValue];
          onChange(newValue);
          // Close dropdown after selection in single mode by clicking the button
          setTimeout(() => {
            const button = refs.domReference.current as HTMLButtonElement;
            button?.click();
          }, 0);
        }
      },
      [value, onChange, disabled, multiple]
    );

    // Handle clear
    const handleClear = useCallback(
      (event: React.MouseEvent) => {
        event.stopPropagation();
        onChange([]);
        onClear?.(event);
      },
      [onChange, onClear]
    );

    // Default display value function
    const defaultDisplayValue = useCallback(
      (values: MultiSelectOption[]) => {
        if (values.length === 0) return finalPlaceholder;
        if (values.length === 1) return values[0].name;
        return multiple
          ? `${values.length} ${t('table.selected')}`
          : values[0].name;
      },
      [finalPlaceholder, t, multiple]
    );

    const displayFn = displayValue || defaultDisplayValue;

    // Custom onBlur handler to prevent premature validation
    const handleBlur = useCallback(() => {
      if (!isOpen && hasInteracted.current) {
        onBlur?.(); // Only trigger onBlur when dropdown is closed and has been interacted with
      }
    }, [isOpen, onBlur]);

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          selectRef.current &&
          !selectRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
          document.removeEventListener('mousedown', handleClickOutside);
      }
    }, [isOpen]);

    // Track interaction and trigger onBlur when dropdown closes
    useEffect(() => {
      if (isOpen) {
        hasInteracted.current = true;
      } else if (hasInteracted.current) {
        handleBlur();
      }
    }, [isOpen, handleBlur]);

    // Focus search input when dropdown opens (handles nested modals)
    useEffect(() => {
      if (isOpen && searchable && searchInputRef.current) {
        // Use requestAnimationFrame to ensure the DOM is ready
        // This is crucial for nested modals where focus trapping may interfere
        const rafId = requestAnimationFrame(() => {
          // Use setTimeout to escape any focus traps from parent modals
          setTimeout(() => {
            searchInputRef.current?.focus({ preventScroll: true });
          }, 50);
        });
        return () => cancelAnimationFrame(rafId);
      }
    }, [isOpen, searchable]);

    return (
      <div className={cn('relative', className)} ref={ref}>
        {label && (
          <label
            className={cn(
              'flex items-center gap-1.5 font-medium text-gray-700',
              labelClasses.size[size],
              labelClassName
            )}
          >
            <span>{label}</span>
            {helperText && (
              <span className="group relative inline-flex">
                <PiInfo className="h-4 w-4 text-primary" />
                <span className="invisible absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-xs -translate-x-1/2 rounded-md border-1 border-gray-200 bg-gray-0 px-3 py-2 text-xs opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100">
                  {helperText}
                  <span className="absolute left-1/2 top-full -mt-1 -translate-x-1/2 border-4 border-transparent border-t-gray-100"></span>
                </span>
              </span>
            )}
          </label>
        )}

        <div ref={selectRef}>
          <Listbox
            value={value}
            onChange={onChange}
            disabled={disabled || isLoading}
            multiple={multiple}
          >
            {({ open }) => {
              return (
                <>
                  <div className="relative" ref={setSelectElement}>
                    <Listbox.Button
                      ref={refs.setReference}
                      className={cn(
                        selectClasses.base,
                        selectClasses.size[size],
                        selectClasses.rounded[rounded],
                        selectClasses.variant[variant].base,
                        selectClasses.variant[variant].color[color],
                        (disabled || isLoading) && selectClasses.disabled,
                        error && selectClasses.error,
                        'justify-between',
                        withChips &&
                          selectedOptions.length > 0 &&
                          '!h-auto py-2',
                        open && '!border-1 !border-primary',
                        selectClassName
                      )}
                    >
                      {withChips && selectedOptions.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1">
                          {selectedOptions.map((option) => (
                            <Chip
                              key={option.value}
                              size="sm"
                              classNames={{
                                base: 'bg-primary/10 text-primary',
                              }}
                              onClose={
                                multiple
                                  ? () => {
                                      handleToggleOption(option.value);
                                    }
                                  : undefined
                              }
                            >
                              {option.label || option.name}
                            </Chip>
                          ))}
                        </div>
                      ) : (
                        <span
                          className={cn(
                            'block truncate text-left',
                            emptyValue && 'text-gray-500'
                          )}
                        >
                          {displayFn(selectedOptions)}
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        {isLoading ? (
                          <Spinner size="sm" color="primary" />
                        ) : (
                          <>
                            {clearable && !emptyValue && !disabled && (
                              <span
                                role="button"
                                onClick={handleClear}
                                className={cn(
                                  clearIconClasses.base,
                                  clearIconClasses.size[size],
                                  'mr-1'
                                )}
                              >
                                <PiX className="h-3 w-3" />
                              </span>
                            )}
                            <HiOutlineSelector
                              className={cn(
                                'h-5 w-5 text-gray-600 transition-transform duration-200',
                                open && 'rotate-180'
                              )}
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </span>
                    </Listbox.Button>

                    <Transition
                      show={open}
                      leave="transition ease-in duration-100"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      {(() => {
                        const listboxOptions = (
                          <Listbox.Options
                            ref={refs.setFloating}
                            style={{
                              ...floatingStyles,
                              width: useContainerWidth
                                ? `${containerWidth}px`
                                : 'auto',
                              minWidth: useContainerWidth
                                ? `${containerWidth}px`
                                : '200px',
                            }}
                            className={cn(
                              'z-50 mt-1 max-h-80 overflow-auto rounded-xl border border-gray-200 bg-gray-0 pb-1 text-base shadow-lg ring-1 ring-gray-1000 ring-opacity-5 drop-shadow-xl focus:outline-none',
                              disablePortal && 'z-[9999]',
                              dropdownClassName
                            )}
                            aria-hidden={false}
                          >
                            {searchable && (
                              <div className="sticky top-0 z-20 border-b border-gray-100 bg-gray-0 px-2 pb-2">
                                <div className="relative pt-2">
                                  <PiMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 z-20 mt-1 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                  <input
                                    ref={searchInputRef}
                                    type="text"
                                    className="relative w-full rounded-md border border-gray-300 bg-gray-0 py-2 pl-9 pr-3 text-sm text-gray-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder={finalSearchPlaceholder}
                                    value={searchTerm}
                                    onChange={(e) =>
                                      setSearchTerm(e.target.value)
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                  />
                                </div>
                              </div>
                            )}

                            {filteredOptions.length === 0 ? (
                              <div className="py-4">
                                <Empty
                                  image={
                                    <SearchNotFoundIcon className="h-40 w-40" />
                                  }
                                  className="py-6"
                                  text={finalEmptyMessage}
                                  textClassName="text-sm"
                                />
                              </div>
                            ) : withSection && groupedOptions ? (
                              // Render with sections
                              groupedOptions.map(
                                ([category, categoryOptions]) => {
                                  // Filter category options based on search
                                  const filteredCategoryOptions =
                                    searchable && searchTerm
                                      ? categoryOptions.filter((option) => {
                                          const term = searchTerm.toLowerCase();
                                          const searchableText = (
                                            option.name ||
                                            option.label?.toString() ||
                                            ''
                                          ).toLowerCase();
                                          return searchableText.includes(term);
                                        })
                                      : categoryOptions;

                                  // Don't render empty categories
                                  if (filteredCategoryOptions.length === 0)
                                    return null;

                                  return (
                                    <div key={category}>
                                      <div className="sticky top-0 z-[5] mb-1 bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-600">
                                        {category}
                                      </div>
                                      {filteredCategoryOptions.map((option) => {
                                        const isSelected = value.includes(
                                          option.value
                                        );

                                        return (
                                          <Listbox.Option
                                            key={option.value}
                                            value={option.value}
                                            disabled={option.disabled}
                                            className={({ active }) =>
                                              cn(
                                                optionClasses.base,
                                                (option.avatar ||
                                                  option.image ||
                                                  option.email ||
                                                  option.description) &&
                                                  optionClasses.withAvatar,
                                                active && optionClasses.active,
                                                option.disabled &&
                                                  optionClasses.disabled
                                              )
                                            }
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              handleToggleOption(option.value);
                                            }}
                                          >
                                            {() => (
                                              <div className="flex items-center gap-3">
                                                {withCheckbox && multiple && (
                                                  <CheckboxComponent
                                                    value={isSelected}
                                                    checked={isSelected}
                                                    onChange={() => {}}
                                                    isDisabled={option.disabled}
                                                    className="pointer-events-none"
                                                  />
                                                )}
                                                {(option.avatar ||
                                                  option.image ||
                                                  option.email) && (
                                                  <Avatar
                                                    name={option.name}
                                                    className="flex-shrink-0"
                                                    size="sm"
                                                    src={
                                                      option.avatar ||
                                                      option.image
                                                    }
                                                    showFallback
                                                  />
                                                )}
                                                <div className="flex min-w-0 flex-1 flex-col">
                                                  <span
                                                    className={cn(
                                                      'block truncate text-sm',
                                                      isSelected &&
                                                        optionClasses.selected
                                                    )}
                                                  >
                                                    {option.label ||
                                                      option.name}
                                                  </span>
                                                  {(option.email ||
                                                    option.description) && (
                                                    <span className="block truncate text-xs text-gray-500">
                                                      {option.email ||
                                                        option.description}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                          </Listbox.Option>
                                        );
                                      })}
                                    </div>
                                  );
                                }
                              )
                            ) : (
                              // Render without sections
                              filteredOptions.map((option) => {
                                const isSelected = value.includes(option.value);

                                return (
                                  <Listbox.Option
                                    key={option.value}
                                    value={option.value}
                                    disabled={option.disabled}
                                    className={({ active }) =>
                                      cn(
                                        optionClasses.base,
                                        (option.avatar ||
                                          option.image ||
                                          option.email ||
                                          option.description) &&
                                          optionClasses.withAvatar,
                                        active && optionClasses.active,
                                        option.disabled &&
                                          optionClasses.disabled
                                      )
                                    }
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleToggleOption(option.value);
                                    }}
                                  >
                                    {() => (
                                      <div className="flex items-center gap-3">
                                        {withCheckbox && multiple && (
                                          <CheckboxComponent
                                            checked={isSelected}
                                            value={isSelected}
                                            onChange={() => {}}
                                            isDisabled={option.disabled}
                                            className="pointer-events-none"
                                          />
                                        )}
                                        {(option.avatar ||
                                          option.image ||
                                          option.email) && (
                                          <Avatar
                                            name={option.name}
                                            className="flex-shrink-0"
                                            size="sm"
                                            src={option.avatar || option.image}
                                            showFallback
                                          />
                                        )}
                                        <div className="flex min-w-0 flex-1 flex-col">
                                          <span
                                            className={cn(
                                              'block truncate text-sm',
                                              isSelected &&
                                                optionClasses.selected
                                            )}
                                          >
                                            {option.label || option.name}
                                          </span>
                                          {(option.email ||
                                            option.description) && (
                                            <span className="block truncate text-xs text-gray-500">
                                              {option.email ||
                                                option.description}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </Listbox.Option>
                                );
                              })
                            )}
                          </Listbox.Options>
                        );

                        // Conditionally wrap with FloatingPortal
                        return disablePortal ? (
                          listboxOptions
                        ) : (
                          <FloatingPortal preserveTabOrder={false}>
                            {listboxOptions}
                          </FloatingPortal>
                        );
                      })()}
                    </Transition>
                  </div>
                </>
              );
            }}
          </Listbox>
        </div>

        {error && (
          <FieldError size={size} error={error} className={errorClassName} />
        )}
      </div>
    );
  }
);

MultiSelect.displayName = 'MultiSelect';

export default MultiSelect;
