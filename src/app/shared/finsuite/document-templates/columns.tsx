'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import cn from '@/utils/class-names';
import React from 'react';
import dynamic from 'next/dynamic';
import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { IoArchiveOutline, IoDocumentTextOutline } from 'react-icons/io5';
import { MdOutlineCheck } from 'react-icons/md';

import { LuPencil } from 'react-icons/lu';
import { PiCopySimpleLight, PiUsersThreeBold, PiPaintBrushBold } from 'react-icons/pi';
import {
  TDocumentTemplate,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import { getDocumentTypeLabel } from '@/utils/document-types';
import { truncateTextAbruptly } from '@/utils/trucate-text';
import { AiOutlineHistory } from 'react-icons/ai';

// Dynamically import heavy dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

export function getDocumentStatusBadge(
  status: TDocumentTemplateStatus,
  t: (key: any) => string
) {
  switch (status) {
    case TDocumentTemplateStatus.ACTIVE:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('table.documentTemplates.active')}
          </Text>
        </div>
      );
    case TDocumentTemplateStatus.INACTIVE:
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('table.documentTemplates.inactive')}
          </Text>
        </div>
      );
    case TDocumentTemplateStatus.DRAFT:
      return (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-dark">
            {t('table.documentTemplates.draft')}
          </Text>
        </div>
      );
    case TDocumentTemplateStatus.ARCHIVED:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {t('table.documentTemplates.archived')}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}

function getNewBadge(newText: string) {
  return (
    <Badge
      color="success"
      variant="outline"
      size="sm"
      className={cn(
        'ml-2 border border-green bg-opacity-50 px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider text-green-900 dark:bg-green dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
        ' bg-opacity-40 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900'
      )}
    >
      {newText}
    </Badge>
  );
}

type Columns = {
  data: TDocumentTemplate[];
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onView?: (template: TDocumentTemplate) => void;
  onEdit?: (template: TDocumentTemplate) => void;
  onDesign?: (template: TDocumentTemplate) => void;
  onToggleStatus?: (template: TDocumentTemplate) => void;
  onCopy?: (id: string) => void;
  onViewHistory?: (template: TDocumentTemplate) => void;
  onBulkRegenerate?: (template: TDocumentTemplate) => void;
  t: (key: any) => string;
};

export const getColumns = ({
  data,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  t,
  ...props
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t('table.documentTemplates.selectAll')}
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
    render: (_: any, row: TDocumentTemplate) => (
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
    title: <HeaderCell title={t('table.documentTemplates.templateName')} />,
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'name',
    width: 370,
    render: (_: string, row: TDocumentTemplate) => (
      <AvatarCard
        src={<IoDocumentTextOutline size={'30'} />}
        name={row.name}
        description={truncateTextAbruptly(
          row.description || `${getDocumentTypeLabel(row.document_type, t)}`,
          40
        )}
        // Show "New" badge if created within the last 5 days
        badge={
          new Date(row.created_at) >
            new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) &&
          getNewBadge(t('table.documentTemplates.new'))
        }
      />
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.documentType')} />,
    onHeaderCell: () => onHeaderCellClick('document_type'),
    dataIndex: 'document_type',
    key: 'document_type',
    width: 230,
    render: (_: string, row: TDocumentTemplate) => {
      const typeLabel = getDocumentTypeLabel(row.document_type, t);

      return (
        <Badge className="text-xs opacity-80" variant="outline">
          {typeLabel}
        </Badge>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.signature')} />,
    dataIndex: 'requires_signature',
    key: 'requires_signature',
    width: 150,
    render: (_: string, row: TDocumentTemplate) => (
      <div>
        <Badge
          variant="outline"
          color={row.requires_signature ? 'success' : 'DEFAULT'}
        >
          {row.requires_signature
            ? t('table.documentTemplates.yes')
            : t('table.documentTemplates.no')}
        </Badge>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.status')} />,
    onHeaderCell: () => onHeaderCellClick('status'),
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (_: string, row: TDocumentTemplate) =>
      getDocumentStatusBadge(row.status, t),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.created')} />,
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 200,
    render: (_: string, row: TDocumentTemplate) => (
      <div className="flex flex-col">
        <DateCell date={row.created_at} />
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('table.documentTemplates.updated')} />,
    onHeaderCell: () => onHeaderCellClick('updated_at'),
    dataIndex: 'updated_at',
    key: 'updated_at',
    width: 200,
    render: (_: string, row: TDocumentTemplate) => (
      <div className="flex flex-col">
        <DateCell date={row.updated_at} />
      </div>
    ),
  },
  {
    fixed: 'right',
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: TDocumentTemplate) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <Tooltip
          size="sm"
          content={() => t('table.documentTemplates.viewTemplate')}
          placement="top"
          color="invert"
        >
          <ActionIcon
            tag="span"
            size="sm"
            variant="outline"
            className=" hover:!border-primary hover:text-primary"
            onClick={() => props.onView && props.onView(row)}
          >
            <HiOutlineEye className="h-4 w-4 opacity-60" />
          </ActionIcon>
        </Tooltip>
        <DropdownMenuComponent
          button={
            <Tooltip
              size="sm"
              content={() => t('table.documentTemplates.actions')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="cursor-pointer hover:!border-primary hover:text-primary"
              >
                <HiDotsVertical className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
          }
          section={[
            {
              title: t('table.documentTemplates.actions'),
              dropdownItems: [
                {
                  title: t('table.documentTemplates.editTemplate'),
                  description: t('table.documentTemplates.editTemplateDesc'),
                  startContent: <LuPencil className={cn(iconClasses)} />,
                  onClick: () => props.onEdit && props.onEdit(row),
                  color: 'primary',
                },
                {
                  title: t('table.documentTemplates.designer.openDesigner'),
                  description: t('table.documentTemplates.designer.openDesignerDesc'),
                  startContent: <PiPaintBrushBold className={cn(iconClasses)} />,
                  onClick: () => props.onDesign && props.onDesign(row),
                  color: 'primary',
                },
                {
                  title: t('table.documentTemplates.copyId'),
                  description: t('table.documentTemplates.copyIdDesc'),
                  startContent: (
                    <PiCopySimpleLight className={`${iconClasses}`} />
                  ),
                  onClick: () => props.onCopy && props.onCopy(row.id),
                  color: 'primary',
                },
                {
                  title: t('table.documentTemplates.viewHistory'),
                  description: t('table.documentTemplates.viewHistoryDesc'),
                  startContent: (
                    <AiOutlineHistory className={cn(iconClasses)} />
                  ),
                  onClick: () =>
                    props.onViewHistory && props.onViewHistory(row),
                  color: 'primary',
                },
                // Show bulk regenerate option only for ACTIVE templates
                ...(row.status === TDocumentTemplateStatus.ACTIVE &&
                props.onBulkRegenerate
                  ? [
                      {
                        title: t(
                          'table.documentTemplates.bulkRegenerate.action'
                        ),
                        description: t(
                          'table.documentTemplates.bulkRegenerate.actionDesc'
                        ),
                        startContent: (
                          <PiUsersThreeBold className={cn(iconClasses)} />
                        ),
                        onClick: () =>
                          props.onBulkRegenerate && props.onBulkRegenerate(row),
                        color: 'primary' as const,
                      },
                    ]
                  : []),
                // Show disable/reactivate/activate option based on template status
                ...(row.status === TDocumentTemplateStatus.ACTIVE
                  ? [
                      {
                        onClick: () =>
                          props.onToggleStatus && props.onToggleStatus(row),
                        color: 'warning' as const,
                        title: t('table.documentTemplates.disableTemplate'),
                        description: t(
                          'table.documentTemplates.disableConfirm'
                        ),
                        startContent: (
                          <IoArchiveOutline className={iconClasses} />
                        ),
                      },
                    ]
                  : row.status === TDocumentTemplateStatus.INACTIVE
                  ? [
                      {
                        onClick: () =>
                          props.onToggleStatus && props.onToggleStatus(row),
                        color: 'success' as const,
                        title: t('table.documentTemplates.reactivateTemplate'),
                        description: t(
                          'table.documentTemplates.reactivateTemplateDesc'
                        ),
                        startContent: (
                          <IoArchiveOutline
                            className={cn(iconClasses, 'rotate-180')}
                          />
                        ),
                      },
                    ]
                  : row.status === TDocumentTemplateStatus.DRAFT
                  ? [
                      {
                        onClick: () =>
                          props.onToggleStatus && props.onToggleStatus(row),
                        color: 'success' as const,
                        title: t('table.documentTemplates.activateTemplate'),
                        description: t(
                          'table.documentTemplates.activateTemplateDesc'
                        ),
                        startContent: (
                          <MdOutlineCheck className={iconClasses} />
                        ),
                      },
                    ]
                  : []),
              ],
            },
          ]}
        />
      </div>
    ),
  },
];
