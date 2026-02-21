'use client';

import React from 'react';
import { Empty } from 'rizzui';
import RcTable from 'rc-table';
import { ActionIcon } from '@/components/ui/action-icon';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Popover } from '@/components/ui/popover';
import { addSpacesToCamelCase } from '@/utils/add-spaces-to-camel-case';
import { Title, Text } from '@/components/ui/text';
import { PiTextColumns } from 'react-icons/pi';

import cn from '@/utils/class-names';

export type ExtractProps<T> = T extends React.ComponentType<infer P> ? P : T;

/**
 * Error boundary that auto-recovers from rc-table Cell hook state corruption.
 * This occurs during Next.js Fast Refresh (HMR) when hook state gets stale
 * inside rc-table's internal Cell component (useHoverState → useEvent → useCallback).
 * The boundary catches the error, briefly unmounts the table, then re-mounts
 * with fresh hook state.
 */
interface TableErrorBoundaryState {
  hasError: boolean;
  retryCount: number;
}

class TableErrorBoundary extends React.Component<
  { children: React.ReactNode },
  TableErrorBoundaryState
> {
  static MAX_RETRIES = 3;

  state: TableErrorBoundaryState = { hasError: false, retryCount: 0 };

  static getDerivedStateFromError(): Partial<TableErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidUpdate(
    prevProps: { children: React.ReactNode },
    prevState: TableErrorBoundaryState
  ) {
    if (prevProps.children !== this.props.children && this.state.retryCount > 0) {
      this.setState({ retryCount: 0 });
    }

    if (
      this.state.hasError &&
      !prevState.hasError &&
      this.state.retryCount < TableErrorBoundary.MAX_RETRIES
    ) {
      requestAnimationFrame(() => {
        this.setState((prev) => ({
          hasError: false,
          retryCount: prev.retryCount + 1,
        }));
      });
    }
  }

  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(
        '[Table] Auto-recovering from rc-table hook state error (HMR artifact):',
        error.message
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const classes = {
  table:
    '[&_.rc-table-content]:overflow-x-auto [&_table]:w-full [&_.rc-table-row:hover]:bg-gray-50 [&_.rc-table-row:hover]:dark:bg-gray-50 [&_.rc-table-row-expand-icon-cell]:w-14',
  thead:
    '[&_thead]:text-left [&_thead]:rtl:text-right [&_th.rc-table-cell]:uppercase [&_th.rc-table-cell]:text-xs [&_th.rc-table-cell]:font-semibold [&_th.rc-table-cell]:tracking-wider [&_th.rc-table-cell]:text-gray-500',
  tCell:
    '[&_.rc-table-cell]:px-3 [&_th.rc-table-cell]:py-3 [&_td.rc-table-cell]:py-4',
  variants: {
    classic:
      '[&_thead]:bg-gray-200 dark:[&_thead]:bg-gray-100 [&_.rc-table-container]:border-x [&_.rc-table-container]:border-gray-200/70 [&_td.rc-table-cell]:border-b [&_td.rc-table-cell]:border-gray-200/70 [&_thead]:border-y [&_thead]:border-gray-200/70',
    modern:
      '[&_thead_th]:bg-gray-100 [&_td.rc-table-cell]:border-b [&_td.rc-table-cell]:border-gray-200/70 [&_thead_.rc-table-row-expand-icon-cell]:bg-gray-100',
    minimal:
      '[&_thead_th]:bg-gray-100 [&_thead_th:first-child]:rounded-ss-lg [&_thead_th:first-child]:rounded-es-lg [&_thead_th:last-child]:rounded-se-lg [&_thead_th:last-child]:rounded-ee-lg [&_thead_.rc-table-row-expand-icon-cell]:bg-gray-100',
    elegant:
      '[&_thead]:border-y [&_thead]:border-gray-200/70 [&_td.rc-table-cell]:border-b [&_td.rc-table-cell]:border-gray-200/70',
    retro:
      '[&_thead]:border-y [&_thead]:border-gray-200/70 [&_tbody_tr:last-child_td.rc-table-cell]:border-b [&_tbody_tr:last-child_td.rc-table-cell]:border-gray-200/70',
  },
  striped:
    '[&_.rc-table-row:nth-child(2n)_.rc-table-cell]:bg-gray-100/50 [&_.rc-table-row:hover]:bg-transparent',
};

type RCTableProps = ExtractProps<typeof RcTable>;

export interface TableProps
  extends Omit<RCTableProps, 'className' | 'emptyText'> {
  /** Set empty text, it will only appear when table has no data */
  emptyText?: React.ReactElement;
  /** The variants of the component are: */
  variant?: keyof typeof classes.variants;
  /** Add striping style */
  striped?: boolean;
  /** Add custom classes for extra style */
  className?: string;
}

/**
 *  React table component with useful functions. Under the hood we are using `rc-table` package,
 * you can check their official documentation for more details -> https://www.npmjs.com/package/rc-table
 */
export default function Table({
  striped,
  variant = 'classic',
  emptyText,
  className,
  ...props
}: TableProps) {
  return (
    <TableErrorBoundary>
      <RcTable
        className={cn(
          classes.table,
          classes.thead,
          classes.tCell,
          classes.variants[variant],
          striped && classes.striped,
          className
        )}
        emptyText={
          emptyText || (
            <div className="py-5 text-center lg:py-8">
              <Empty /> <Text className="mt-3">Keine Daten</Text>
            </div>
          )
        }
        {...props}
      />
    </TableErrorBoundary>
  );
}

// Table Header Cell Component
type TextAlign = 'left' | 'center' | 'right';

export interface HeaderCellProps {
  title: React.ReactNode;
  width?: number;
  /** Set table header cell text alignment */
  align?: TextAlign;
  /** Make header cell text ellipsis, you need to set width prop too */
  ellipsis?: boolean;
  /** Make sortable column, it's also required ascending prop too. Check our example for more details. */
  sortable?: boolean;
  /** Make ascending column, it's also required sortable prop too. Check our example for more details. */
  ascending?: boolean;
  /** Add custom classes to the sort icon for extra style */
  iconClassName?: string;
  /** Add custom classes for extra style */
  className?: string;
}

// A util func
function handleTextAlignment(align: TextAlign) {
  if (align === 'center') return 'justify-center';
  if (align === 'right') return 'justify-end';
  return '';
}

export function HeaderCell({
  title,
  align = 'left',
  width,
  ellipsis,
  sortable,
  ascending,
  iconClassName,
  className,
}: HeaderCellProps) {
  if (ellipsis && width === undefined) {
    console.warn(
      'When ellipsis is true make sure you are using the same column width in HeaderCell component too.'
    );
  }
  if (width !== undefined && ellipsis !== true) {
    console.warn(
      "width prop without ellipsis won't work, please set ellipsis prop true."
    );
  }
  return (
    <div
      className={cn(
        'flex items-center gap-1',
        sortable && 'cursor-pointer',
        handleTextAlignment(align),
        className
      )}
    >
      <div
        {...(ellipsis && { className: 'truncate' })}
        {...(ellipsis && width && { style: { width } })}
      >
        {title}
      </div>
      {sortable && (
        <div className="inline-flex">
          {ascending ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              className={cn('h-auto w-3', iconClassName)}
              viewBox="0 0 16 16"
            >
              <path d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              className={cn('h-auto w-3', iconClassName)}
              viewBox="0 0 16 16"
            >
              <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
            </svg>
          )}
        </div>
      )}
    </div>
  );
}

type ToggleColumnsTypes<T> = {
  columns: T[];
  checkedColumns: string[];
  setCheckedColumns: React.Dispatch<React.SetStateAction<string[]>>;
  hideIndex?: number;
  /** Translation function for toggle columns text */
  t: (key: string) => string;
};

export function ToggleColumns<T>({
  columns,
  checkedColumns,
  setCheckedColumns,
  hideIndex,
  t,
}: ToggleColumnsTypes<T>) {
  return (
    <div className="">
      <Popover
        content={() => (
          <div className="px-0.5 pt-2 text-left rtl:text-right">
            <Title as="h6" className="mb-1 px-0.5 text-sm font-semibold">
              {t('tableFilter.toggleColumns')}
            </Title>
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 px-1.5 pb-3.5 pt-4">
              {columns.map((column: any, index) => {
                if (column.dataIndex?.toLowerCase() === 'checked') {
                  return null;
                }
                const isChecked = checkedColumns.includes(column.dataIndex);
                const label = addSpacesToCamelCase(
                  column?.title?.props?.title ?? column.dataIndex
                );
                return (
                  <div
                    key={index}
                    className={cn(
                      'flex cursor-pointer items-center capitalize',
                      hideIndex && index === hideIndex ? 'hidden' : ''
                    )}
                  >
                    <CheckboxComponent
                      checked={isChecked}
                      value={isChecked}
                      visibleLabel={label}
                      className="ml-2 rtl:mr-2"
                      onChange={(checked: boolean) => {
                        if (checked) {
                          setCheckedColumns((prev) => [
                            ...prev,
                            column.dataIndex,
                          ]);
                        } else {
                          setCheckedColumns((prev) =>
                            prev.filter((v) => v !== column.dataIndex)
                          );
                        }
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
        shadow="sm"
        placement="bottom-end"
        className="dark:bg-gray-50 [&>svg]:dark:fill-gray-100"
      >
        <ActionIcon variant="outline" title={t('tableFilter.toggleColumns')}>
          <PiTextColumns strokeWidth={3} className=" h-6 w-6" />
        </ActionIcon>
      </Popover>
    </div>
  );
}
