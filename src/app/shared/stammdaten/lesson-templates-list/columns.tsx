'use client';

import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { Text, Title } from '@/components/ui/text';
import PencilIcon from '@/components/icons/pencil';
import TrashIcon from '@/components/icons/trash';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';
import DateCell from '@/components/ui/date-cell';
import { CommonTranslationFn } from '@/hooks/use-translation';

type Columns = {
  data: TLessonTemplate[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onEditItem?: (template: TLessonTemplate) => void;
  t: CommonTranslationFn;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onDeleteItem,
  onEditItem,
  t,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t('selectAll')}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
          value={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    render: (_: any, row: TLessonTemplate) => (
      <div className="inline-flex ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('lessonTemplates.name')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'name'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'name',
    width: 250,
    render: (_: string, row: TLessonTemplate) => (
      <div className="flex flex-col">
        <Title as="h6" className="mb-0.5 line-clamp-1 !text-sm font-semibold">
          {row.name}
        </Title>
        {row.description && (
          <Text className="line-clamp-1 text-xs text-gray-500">
            {row.description}
          </Text>
        )}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('lessonTemplates.duration')} />,
    dataIndex: 'duration_minutes',
    key: 'duration_minutes',
    width: 150,
    render: (duration_minutes: number) => (
      <div className="flex items-center gap-1">
        <Badge renderAsDot className="bg-blue-500" />
        <Text className="text-sm font-medium">
          {duration_minutes} {t('lessonTemplates.minutes')}
        </Text>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('lessonTemplates.chapters')} />,
    dataIndex: 'chapters',
    key: 'chapters',
    width: 120,
    render: (_: any, row: TLessonTemplate) => (
      <Text className="text-sm">
        {row.chapters?.length || 0} {t('lessonTemplates.chapters')}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('lessonTemplates.instructor')} />,
    dataIndex: 'instructor',
    key: 'instructor',
    width: 180,
    render: (_: any, row: TLessonTemplate) =>
      row.instructor ? (
        <Text className="text-sm">
          {row.instructor.first_name} {row.instructor.last_name}
        </Text>
      ) : (
        <Text className="text-sm text-gray-400">
          {t('lessonTemplates.notAssigned')}
        </Text>
      ),
  },
  {
    title: (
      <HeaderCell
        title={t('lessonTemplates.createdAt')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'created_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 180,
    render: (created_at: string) => <DateCell date={new Date(created_at)} />,
  },
  {
    title: (
      <HeaderCell
        className="ps-3"
        title={<span className="whitespace-nowrap"></span>}
      />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 110,
    fixed: 'right',
    render: (_: string, row: TLessonTemplate) => {
      // If no actions available, return empty div
      if (!onEditItem && !onDeleteItem) {
        return <div className="pe-4" />;
      }

      return (
        <div className="flex items-center justify-end gap-3 pe-4">
          {/* Edit button - only show if user has update permission */}
          {onEditItem && (
            <Tooltip
              size="sm"
              content={() => t('edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onEditItem(row)}
                size="sm"
                variant="outline"
                className="hover:!border-primary hover:!text-primary"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}

          {/* Delete button - only show if user has delete permission */}
          {onDeleteItem && (
            <Tooltip
              size="sm"
              content={() => t('delete')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onDeleteItem(row.id)}
                size="sm"
                variant="outline"
                className="hover:!border-danger hover:!text-danger"
              >
                <TrashIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}
        </div>
      );
    },
  },
];
