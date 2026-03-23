'use client';

import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import TrashIcon from '@/components/icons/trash';
import { AdkCurriculumTopic, AdkStage } from '@/data/api/fs-manager/adk-api';

type TranslationFn = (key: string) => string;

const STAGE_LABELS: Record<AdkStage, { de: string; en: string }> = {
  BASIC: { de: 'Grundstufe', en: 'Basic' },
  INTERMEDIATE: { de: 'Aufbaustufe', en: 'Intermediate' },
  ADVANCED: { de: 'Leistungsstufe', en: 'Advanced' },
  SPECIAL_DRIVES: { de: 'Sonderfahrten', en: 'Special Drives' },
  EXAM_PREPARATION: { de: 'Reife-/Teststufe', en: 'Exam Prep' },
  BASIC_DRIVING_TASKS: { de: 'Grundfahraufgaben', en: 'Basic Driving Tasks' },
};

type Columns = {
  data: AdkCurriculumTopic[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onDeleteItem?: (id: string | string[]) => void;
  onEditItem?: (topic: AdkCurriculumTopic) => void;
  t: TranslationFn;
  locale: string;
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
  locale,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label="Select All"
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length && data.length > 0}
          value={checkedItems.length === data.length && data.length > 0}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    fixed: 'left',
    render: (_: any, row: AdkCurriculumTopic) => (
      <div className="inline-flex ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          // Only allow selecting custom topics (official topics can't be deleted)
          isDisabled={row.is_official}
          {...(!row.is_official && onChecked
            ? { onChange: () => onChecked(row.id) }
            : {})}
        />
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('adk.curriculum.table.number')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'topic_number'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('topic_number'),
    dataIndex: 'topic_number',
    key: 'topic_number',
    width: 80,
    render: (num: number) => (
      <span className="font-mono text-sm text-gray-700">{num}</span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('adk.curriculum.table.stage')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'stage'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('stage'),
    dataIndex: 'stage',
    key: 'stage',
    width: 180,
    render: (stage: AdkStage) => (
      <span className="whitespace-nowrap text-sm text-gray-700">
        {locale === 'de' ? STAGE_LABELS[stage]?.de : STAGE_LABELS[stage]?.en}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('adk.curriculum.table.name')} />,
    dataIndex: 'name_de',
    key: 'name_de',
    width: 300,
    render: (nameDe: string, row: AdkCurriculumTopic) => (
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-gray-900">{nameDe}</span>
        {row.name_en && (
          <span className="text-xs text-gray-500">{row.name_en}</span>
        )}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('adk.curriculum.table.type')} />,
    dataIndex: 'is_official',
    key: 'is_official',
    width: 130,
    render: (isOfficial: boolean) =>
      isOfficial ? (
        <div className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-50 px-2.5 py-1">
          <Badge renderAsDot color="info" />
          <span className="text-xs font-semibold text-blue-700">
            {t('adk.curriculum.official')}
          </span>
        </div>
      ) : (
        <div className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-50 px-2.5 py-1">
          <Badge renderAsDot color="warning" />
          <span className="text-xs font-semibold text-amber-700">
            {t('adk.curriculum.custom')}
          </span>
        </div>
      ),
  },
  {
    title: <HeaderCell title={t('adk.curriculum.table.gfa')} />,
    dataIndex: 'is_grundfahraufgabe',
    key: 'is_grundfahraufgabe',
    width: 170,
    render: (isGfa: boolean) =>
      isGfa ? (
        <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-50 px-2.5 py-1">
          <Badge renderAsDot color="success" />
          <span className="text-xs font-semibold text-green-700">
            {t('adk.curriculum.table.gfaYes')}
          </span>
        </div>
      ) : (
        <span className="text-sm text-gray-400">—</span>
      ),
  },
  {
    title: <HeaderCell title={t('adk.curriculum.table.classes')} />,
    dataIndex: 'applicable_classes',
    key: 'applicable_classes',
    width: 150,
    render: (classes: string[]) =>
      classes.length === 0 ? (
        <span className="text-sm text-gray-500">
          {t('adk.curriculum.allClasses')}
        </span>
      ) : (
        <div className="flex flex-wrap gap-1">
          {classes.map((cls) => (
            <span
              key={cls}
              className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700"
            >
              {cls}
            </span>
          ))}
        </div>
      ),
  },
  {
    title: (
      <HeaderCell
        className="ps-3"
        title={<span className="whitespace-nowrap"></span>}
      />
    ),
    fixed: 'right',
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: AdkCurriculumTopic) => {
      // Official topics can only be edited (not deleted)
      const canEdit = !!onEditItem;
      const canDeleteRow = !row.is_official && !!onDeleteItem;

      if (!canEdit && !canDeleteRow) {
        return <div className="pe-4" />;
      }

      return (
        <div className="flex items-center justify-end gap-3 pe-4">
          {canEdit && (
            <Tooltip
              size="sm"
              content={() => t('edit')}
              placement="top"
              color="invert"
              className="hover:!border-primary hover:text-primary"
            >
              <ActionIcon
                onClick={() => onEditItem!(row)}
                size="sm"
                variant="outline"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}

          {canDeleteRow && (
            <Tooltip
              size="sm"
              content={() => t('delete')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onDeleteItem!([row.id])}
                size="sm"
                variant="outline"
                className="hover:!border-danger hover:text-danger"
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
