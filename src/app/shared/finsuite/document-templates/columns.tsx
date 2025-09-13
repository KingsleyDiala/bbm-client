'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text, Title } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Checkbox } from '@/components/ui/checkbox';
import {
  PiEyeBold,
  PiNotePencilBold,
  PiToggleLeftBold,
  PiToggleRightBold,
  PiTrashBold,
  PiFileTextBold,
} from 'react-icons/pi';
import { DocumentTemplate, DOCUMENT_TYPES } from '@/types/document-templates';
import { formatDate } from '@/utils/format-date';

type Columns = {
  data: DocumentTemplate[];
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onView?: (template: DocumentTemplate) => void;
  onEdit?: (template: DocumentTemplate) => void;
  onToggleStatus?: (template: DocumentTemplate) => void;
  onDelete?: (template: DocumentTemplate) => void;
  t: (key: any) => string;
};

export const getColumns = ({
  data,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  t,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={t('table.documentTemplates.selectAll')}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    fixed: 'left',
    render: (_: any, row: DocumentTemplate) => (
      <div className="inline-flex ps-2">
        <Checkbox
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.templateName')} />,
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'name',
    width: 280,
    render: (_: string, row: DocumentTemplate) => (
      <div className="flex items-center gap-3">
        <PiFileTextBold
          className={`h-8 w-8 flex-shrink-0 overflow-hidden object-contain ${
            !row.is_active && 'text-gray-400'
          }`}
        />
        <div className="ml-3 rtl:ml-0 rtl:mr-3">
          <Title
            as="h6"
            className={`mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium ${
              !row.is_active && 'text-gray-400'
            }`}
          >
            {row.name}
          </Title>
          {row.description && (
            <Text className="mt-1 line-clamp-2 text-xs text-gray-500">
              {row.description}
            </Text>
          )}
        </div>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.documentType')} />,
    onHeaderCell: () => onHeaderCellClick('document_type'),
    dataIndex: 'document_type',
    key: 'document_type',
    width: 180,
    render: (_: string, row: DocumentTemplate) => {
      const typeLabel =
        DOCUMENT_TYPES.find((type) => type.value === row.document_type)
          ?.label || row.document_type;

      return (
        <Badge variant="outline" className="text-xs">
          {typeLabel}
        </Badge>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.fields')} />,
    onHeaderCell: () => onHeaderCellClick('fields_count'),
    dataIndex: 'fields_count',
    key: 'fields_count',
    width: 120,
    render: (_: string, row: DocumentTemplate) => (
      <Text className="text-center">{row.fields?.length || 0}</Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.usage')} />,
    onHeaderCell: () => onHeaderCellClick('usage_count'),
    dataIndex: 'usage_count',
    key: 'usage_count',
    width: 120,
    render: (_: string, row: DocumentTemplate) => (
      <Text className="text-center">{row.usage_count || 0}</Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.signature')} />,
    dataIndex: 'requires_signature',
    key: 'requires_signature',
    width: 140,
    render: (_: string, row: DocumentTemplate) => (
      <div className="flex justify-center">
        <Badge variant={row.requires_signature ? 'solid' : 'outline'}>
          {row.requires_signature
            ? t('table.documentTemplates.yes')
            : t('table.documentTemplates.no')}
        </Badge>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.status')} />,
    onHeaderCell: () => onHeaderCellClick('is_active'),
    dataIndex: 'is_active',
    key: 'is_active',
    width: 120,
    render: (_: string, row: DocumentTemplate) => (
      <div className="flex justify-center">
        <Badge variant={row.is_active ? 'solid' : 'outline'}>
          {row.is_active
            ? t('table.documentTemplates.active')
            : t('table.documentTemplates.inactive')}
        </Badge>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.created')} />,
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 180,
    render: (_: string, row: DocumentTemplate) => (
      <div className="flex flex-col">
        <Text className="text-sm">
          {formatDate(row.created_at, 'DD MMM, YYYY')}
        </Text>
        {row.created_by_name && (
          <Text className="text-xs text-gray-500">
            {t('table.documentTemplates.by')} {row.created_by_name}
          </Text>
        )}
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.documentTemplates.actions')}
        className="opacity-0"
      />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: DocumentTemplate) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        {onView && (
          <Tooltip
            size="sm"
            content={() => t('table.documentTemplates.viewTemplate')}
            placement="top"
            color="invert"
          >
            <ActionIcon onClick={() => onView(row)} size="sm" variant="outline">
              <PiEyeBold className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}

        {onEdit && (
          <Tooltip
            size="sm"
            content={() => t('table.documentTemplates.editTemplate')}
            placement="top"
            color="invert"
          >
            <ActionIcon onClick={() => onEdit(row)} size="sm" variant="outline">
              <PiNotePencilBold className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}

        {onToggleStatus && (
          <Tooltip
            size="sm"
            content={() =>
              row.is_active
                ? t('table.documentTemplates.deactivateTemplate')
                : t('table.documentTemplates.activateTemplate')
            }
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => onToggleStatus(row)}
              size="sm"
              variant="outline"
            >
              {row.is_active ? (
                <PiToggleLeftBold className="h-4 w-4" />
              ) : (
                <PiToggleRightBold className="h-4 w-4" />
              )}
            </ActionIcon>
          </Tooltip>
        )}

        {onDelete && (
          <Tooltip
            size="sm"
            content={() => t('table.documentTemplates.deleteTemplate')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => onDelete(row)}
              size="sm"
              variant="outline"
              className="hover:!border-red-600 hover:text-red-600"
            >
              <PiTrashBold className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
      </div>
    ),
  },
];
