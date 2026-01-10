'use client';

import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import TrashIcon from '@/components/icons/trash';
import {
  TCreditRule,
  TrainingType,
} from '@/data/api/helper/fahrschule/credit-rule';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { PiArrowRight } from 'react-icons/pi';

type Columns = {
  data: TCreditRule[];
  classes: TClass[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onEditItem?: (item: TCreditRule) => void;
  t: (key: string, params?: any) => string;
};

/**
 * Get the display label for a credit type
 */
export const getCreditTypeLabel = (
  creditType: string,
  t: (key: string) => string
): string => {
  switch (creditType) {
    case 'REDUCE_HOURS':
      return t('creditRules.creditTypes.reduceHours');
    case 'REDUCE_PERCENT':
      return t('creditRules.creditTypes.reducePercent');
    case 'WAIVE':
      return t('creditRules.creditTypes.waive');
    default:
      return creditType;
  }
};

/**
 * Get the badge color for a credit type
 */
export const getCreditTypeBadgeColor = (
  creditType: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' => {
  switch (creditType) {
    case 'REDUCE_HOURS':
      return 'primary';
    case 'REDUCE_PERCENT':
      return 'info';
    case 'WAIVE':
      return 'success';
    default:
      return 'secondary';
  }
};

/**
 * Training type to translation key mapping
 */
const trainingTypeKeyMap: Record<string, string> = {
  THEORY: 'theory',
  PRACTICAL: 'practical',
  SIMULATOR: 'simulator',
  SPECIAL_HIGHWAY: 'specialHighway',
  SPECIAL_RURAL: 'specialRural',
  SPECIAL_NIGHT: 'specialNight',
  BASIC_DRIVING_TASK: 'basicDrivingTask',
  PRACTICE_TYPE1: 'practiceType1',
  PRACTICE_TYPE2: 'practiceType2',
  MANUAL_TRANSMISSION: 'manualTransmission',
  MANUAL_COMPETENCY: 'manualCompetency',
  OBSERVATION: 'observation',
  PRACTICAL_EXERCISE: 'practicalExercise',
};

/**
 * Get the display label for a training type
 */
export const getTrainingTypeLabel = (
  trainingType: TrainingType,
  t: (key: string) => string
): string => {
  const key = trainingTypeKeyMap[trainingType];
  return key ? t(`creditRules.trainingTypes.${key}`) : trainingType;
};

/**
 * Format credit value display
 */
export const formatCreditValue = (
  creditType: string,
  creditValue?: number
): string => {
  if (creditType === 'WAIVE') return '-';
  if (creditValue === undefined || creditValue === null) return '-';
  if (creditType === 'REDUCE_PERCENT') return `${creditValue}%`;
  return `${creditValue}`;
};

export const getColumns = ({
  data,
  classes,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onDeleteItem,
  onEditItem,
  t,
}: Columns) => {
  // Helper to get class name by ID
  const getClassName = (classId: string): string => {
    const foundClass = classes.find((c) => c.id === classId);
    return foundClass?.name || classId;
  };

  return [
    {
      title: (
        <div className="ps-2">
          <CheckboxComponent
            label={t('creditRules.table.selectAll')}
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
      render: (_: any, row: TCreditRule) => (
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
          title={t('creditRules.table.sourceClass')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'source_class_id'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('source_class_id'),
      dataIndex: 'source_class_id',
      key: 'source_class_id',
      width: 100,
      render: (sourceClassId: string, row: TCreditRule) => (
        <span className="font-medium text-gray-900">
          {row.source_class_name || getClassName(sourceClassId)}
        </span>
      ),
    },
    {
      title: '-->',
      dataIndex: 'arrow',
      key: 'arrow',
      width: 100,
      render: () => (
        <div>
          <PiArrowRight className="h-5 w-5 text-gray-400" />
        </div>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.targetClass')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'target_class_id'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('target_class_id'),
      dataIndex: 'target_class_id',
      key: 'target_class_id',
      width: 100,
      render: (targetClassId: string, row: TCreditRule) => (
        <span className="font-medium text-gray-900">
          {row.target_class_name || getClassName(targetClassId)}
        </span>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.trainingType')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'training_type'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('training_type'),
      dataIndex: 'training_type',
      key: 'training_type',
      width: 160,
      render: (trainingType: TrainingType) => (
        <span className="font-medium text-gray-700">
          {getTrainingTypeLabel(trainingType, t)}
        </span>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.creditType')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'credit_type'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('credit_type'),
      dataIndex: 'credit_type',
      key: 'credit_type',
      width: 160,
      render: (creditType: string) => (
        <Badge
          variant="flat"
          color={getCreditTypeBadgeColor(creditType)}
          className="capitalize"
        >
          {getCreditTypeLabel(creditType, t)}
        </Badge>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.creditValue')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'credit_value'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('credit_value'),
      dataIndex: 'credit_value',
      key: 'credit_value',
      width: 120,
      render: (creditValue: number, row: TCreditRule) => (
        <span className="font-medium">
          {formatCreditValue(row.credit_type, creditValue)}
        </span>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.minMonthsHeld')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'min_months_held'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('min_months_held'),
      dataIndex: 'min_months_held',
      key: 'min_months_held',
      width: 140,
      render: (minMonthsHeld?: number) => (
        <span className="text-gray-600">
          {minMonthsHeld !== undefined && minMonthsHeld !== null
            ? `${minMonthsHeld} ${t('creditRules.table.months')}`
            : '-'}
        </span>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('creditRules.table.status')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'is_active'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('is_active'),
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      render: (isActive: boolean) => (
        <Badge variant="flat" color={isActive ? 'success' : 'secondary'}>
          {isActive
            ? t('creditRules.table.active')
            : t('creditRules.table.inactive')}
        </Badge>
      ),
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (_: string, row: TCreditRule) => {
        // If no actions available, return empty div
        if (!onEditItem && !onDeleteItem) {
          return <div />;
        }

        return (
          <div className="flex items-center justify-end gap-2">
            {/* Edit button - only show if user has update permission */}
            {onEditItem && (
              <Tooltip
                size="sm"
                content={() => t('creditRules.table.edit')}
                placement="top"
                color="invert"
              >
                <button type="button" onClick={() => onEditItem(row)}>
                  <ActionIcon
                    tag="span"
                    size="sm"
                    variant="outline"
                    className="hover:border-gray-900 hover:text-gray-700"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </ActionIcon>
                </button>
              </Tooltip>
            )}

            {/* Delete button - only show if user has delete permission */}
            {onDeleteItem && (
              <Tooltip
                size="sm"
                content={() => t('creditRules.table.delete')}
                placement="top"
                color="invert"
              >
                <button type="button" onClick={() => onDeleteItem(row.id)}>
                  <ActionIcon
                    tag="span"
                    size="sm"
                    variant="outline"
                    className="hover:border-red-600 hover:text-red-500"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </ActionIcon>
                </button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];
};
