'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Badge } from '@/components/ui/badge';
import {
  PiTray,
  PiPaperPlaneTilt,
  PiFileText,
  PiTrash,
  PiStar,
  PiWarning,
  PiArchive,
  PiFolderSimple,
  PiTag,
  PiPlus,
  PiCaretRight,
} from 'react-icons/pi';

// Folder configuration interface
export interface EmailFolder {
  id: string;
  name: string;
  icon: React.ReactNode;
  count?: number;
  color?: string;
}

// Label interface
export interface EmailLabel {
  id: string;
  name: string;
  color: string;
  count?: number;
}

interface FolderItemProps {
  folder: EmailFolder;
  isActive: boolean;
  onClick: () => void;
}

function FolderItem({ folder, isActive, onClick }: FolderItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
        isActive
          ? 'bg-primary text-gray-0'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn(isActive ? 'text-gray-0' : 'text-gray-500')}>
          {folder.icon}
        </span>
        <span className="font-medium">{folder.name}</span>
      </div>
      {folder.count !== undefined && folder.count > 0 && (
        <Badge
          size="sm"
          variant={isActive ? 'outline' : 'flat'}
          className={cn(
            'min-w-[24px] justify-center',
            isActive
              ? 'border-gray-0/30 bg-gray-0/20 text-gray-0'
              : 'bg-gray-200 text-gray-700'
          )}
        >
          {folder.count}
        </Badge>
      )}
    </button>
  );
}

interface LabelItemProps {
  label: EmailLabel;
  isActive: boolean;
  onClick: () => void;
}

function LabelItem({ label, isActive, onClick }: LabelItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
        isActive
          ? 'bg-gray-100 text-gray-900'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn('h-2.5 w-2.5 rounded-full', label.color)} />
        <span className="font-medium">{label.name}</span>
      </div>
      {label.count !== undefined && label.count > 0 && (
        <Badge
          size="sm"
          variant="flat"
          className="min-w-[24px] justify-center bg-gray-200 text-gray-700"
        >
          {label.count}
        </Badge>
      )}
    </button>
  );
}

export interface EmailSidebarProps {
  folders?: EmailFolder[];
  labels?: EmailLabel[];
  activeFolder?: string;
  activeLabel?: string;
  onFolderSelect?: (folderId: string) => void;
  onLabelSelect?: (labelId: string) => void;
  onAddFolder?: () => void;
  onAddLabel?: () => void;
  storageUsed?: number;
  storageTotal?: number;
  className?: string;
}

export function EmailSidebar({
  folders,
  labels,
  activeFolder = 'inbox',
  activeLabel,
  onFolderSelect,
  onLabelSelect,
  onAddFolder,
  onAddLabel,
  storageUsed,
  storageTotal,
  className,
}: EmailSidebarProps) {
  const t = useTranslations('email');
  const [isLabelsExpanded, setIsLabelsExpanded] = useState(true);
  const [isFoldersExpanded, setIsFoldersExpanded] = useState(true);

  // Default folders with translated names
  const defaultFolders: EmailFolder[] = useMemo(
    () => [
      {
        id: 'inbox',
        name: t('sidebar.inbox'),
        icon: <PiTray className="h-4 w-4" />,
      },
      {
        id: 'starred',
        name: t('sidebar.marked'),
        icon: <PiStar className="h-4 w-4" />,
      },
      {
        id: 'drafts',
        name: t('sidebar.drafts'),
        icon: <PiFileText className="h-4 w-4" />,
      },
      {
        id: 'sent',
        name: t('sidebar.sent'),
        icon: <PiPaperPlaneTilt className="h-4 w-4" />,
      },
      {
        id: 'spam',
        name: t('sidebar.spam'),
        icon: <PiWarning className="h-4 w-4" />,
      },
      {
        id: 'archive',
        name: t('sidebar.archive'),
        icon: <PiArchive className="h-4 w-4" />,
      },
      {
        id: 'trash',
        name: t('sidebar.trash'),
        icon: <PiTrash className="h-4 w-4" />,
      },
    ],
    [t]
  );

  const displayFolders = folders ?? defaultFolders;
  const displayLabels = labels ?? [];

  // Calculate storage percentage
  const storagePercentage =
    storageUsed && storageTotal
      ? Math.round((storageUsed / storageTotal) * 100)
      : 0;

  const formatStorage = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(1)} GB`;
  };

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Folders Section */}
      <div className="flex-1 overflow-auto p-3">
        {/* Folders Header */}
        <button
          onClick={() => setIsFoldersExpanded(!isFoldersExpanded)}
          className="mb-2 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700"
        >
          <PiCaretRight
            className={cn(
              'h-3 w-3 transition-transform',
              isFoldersExpanded && 'rotate-90'
            )}
          />
          <span>{t('sidebar.folders')}</span>
        </button>

        {/* Folders List */}
        {isFoldersExpanded && (
          <div className="space-y-1">
            {displayFolders.map((folder) => (
              <FolderItem
                key={folder.id}
                folder={folder}
                isActive={activeFolder === folder.id && !activeLabel}
                onClick={() => onFolderSelect?.(folder.id)}
              />
            ))}
            {onAddFolder && (
              <button
                onClick={onAddFolder}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              >
                <PiFolderSimple className="h-4 w-4" />
                <span>{t('sidebar.addFolder')}</span>
                <PiPlus className="ml-auto h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {/* Labels Section */}
        <div className="mt-6">
          <button
            onClick={() => setIsLabelsExpanded(!isLabelsExpanded)}
            className="mb-2 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700"
          >
            <PiCaretRight
              className={cn(
                'h-3 w-3 transition-transform',
                isLabelsExpanded && 'rotate-90'
              )}
            />
            <span>{t('sidebar.labels')}</span>
          </button>

          {/* Labels List */}
          {isLabelsExpanded && (
            <div className="space-y-1">
              {displayLabels.length > 0 ? (
                displayLabels.map((label) => (
                  <LabelItem
                    key={label.id}
                    label={label}
                    isActive={activeLabel === label.id}
                    onClick={() => onLabelSelect?.(label.id)}
                  />
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-gray-500">
                  {t('labels.noLabels')}
                </p>
              )}
              {onAddLabel && (
                <button
                  onClick={onAddLabel}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                >
                  <PiTag className="h-4 w-4" />
                  <span>{t('sidebar.addLabel')}</span>
                  <PiPlus className="ml-auto h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom section - Storage info (only show if data is provided) */}
      {storageUsed !== undefined && storageTotal !== undefined && (
        <div className="border-t border-gray-200 p-3">
          <div className="rounded-lg bg-gray-100 p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-gray-600">
              <span>{t('sidebar.storage')}</span>
              <span>
                {t('sidebar.storageUsed', {
                  used: formatStorage(storageUsed),
                  total: formatStorage(storageTotal),
                })}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-300">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${storagePercentage}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailSidebar;
