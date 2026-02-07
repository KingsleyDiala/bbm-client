'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Badge } from '@/components/ui/badge';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useEmailLabels } from '@/hooks/api/use-email-labels';
import { LabelList } from '@/app/shared/email/labels/label-list';
import { LabelManager } from '@/app/shared/email/labels/label-manager';
import { LabelDot } from '@/app/shared/email/labels/label-dot';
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
  PiClockCountdown,
  PiGear,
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
          ? 'bg-primary text-gray-0 dark:text-gray-900'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            isActive ? 'text-gray-0 dark:text-gray-900' : 'text-gray-600'
          )}
        >
          {folder.icon}
        </span>
        <span className="font-medium">{folder.name}</span>
      </div>
      {folder.count !== undefined && folder.count > 0 && (
        <Badge
          size="sm"
          variant="flat"
          className={cn(
            'min-w-[24px] justify-center rounded-full',
            isActive
              ? 'bg-gray-0/20 text-gray-0 dark:text-gray-900'
              : 'bg-primary text-gray-0 dark:text-gray-900'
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
        <LabelDot color={label.color} size="md" />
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
  onClearLabel?: () => void;
  onAddFolder?: () => void;
  onAddLabel?: () => void;
  onManageLabels?: () => void;
  storageUsed?: number;
  storageTotal?: number;
  className?: string;
  /** Use dynamic labels from API instead of static labels prop */
  useDynamicLabels?: boolean;
  /** Email account ID for label management */
  emailAccountId?: string;
  /** Folder counts to overlay on default folders (maps folder id to count) */
  folderCounts?: Record<string, number>;
}

export function EmailSidebar({
  folders,
  labels,
  activeFolder = 'inbox',
  activeLabel,
  onFolderSelect,
  onLabelSelect,
  onClearLabel,
  onAddFolder,
  onAddLabel,
  onManageLabels,
  storageUsed,
  storageTotal,
  className,
  useDynamicLabels = false,
  emailAccountId,
  folderCounts,
}: EmailSidebarProps) {
  const t = useTranslations('email');
  const { openModal, closeModal } = useStackedModal();
  const [isLabelsExpanded, setIsLabelsExpanded] = useState(true);
  const [isFoldersExpanded, setIsFoldersExpanded] = useState(true);

  // Fetch labels dynamically if enabled
  const { data: dynamicLabels } = useEmailLabels();

  // Handle opening the label manager
  const handleManageLabels = useCallback(() => {
    if (onManageLabels) {
      onManageLabels();
    } else if (emailAccountId) {
      openModal(
        <LabelManager emailAccountId={emailAccountId} onClose={closeModal} />,
        { size: 'lg' }
      );
    }
  }, [onManageLabels, openModal, closeModal, emailAccountId]);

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
        id: 'scheduled',
        name: t('sidebar.scheduled'),
        icon: <PiClockCountdown className="h-4 w-4" />,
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

  // Merge folder counts into folders
  const displayFolders = useMemo(() => {
    const baseFolders = folders ?? defaultFolders;
    if (!folderCounts) return baseFolders;
    return baseFolders.map((folder) => ({
      ...folder,
      count: folderCounts[folder.id] ?? folder.count,
    }));
  }, [folders, defaultFolders, folderCounts]);

  // Use dynamic labels from API or static labels prop
  const displayLabels = useMemo(() => {
    if (useDynamicLabels && dynamicLabels) {
      return dynamicLabels.map((label) => ({
        id: label.id,
        name: label.name,
        color: label.color || 'bg-gray-500',
        count: label.email_count,
      }));
    }
    return labels ?? [];
  }, [useDynamicLabels, dynamicLabels, labels]);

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
    <div className={cn('flex h-full min-h-0 flex-col', className)}>
      {/* Folders Section */}
      <div className="flex-1 overflow-auto p-3">
        {/* Folders Header */}
        <button
          onClick={() => setIsFoldersExpanded(!isFoldersExpanded)}
          className="mb-2 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-600 hover:text-gray-800"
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
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800"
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
          {useDynamicLabels ? (
            // Use the dynamic LabelList component
            <LabelList
              activeLabel={activeLabel}
              onLabelSelect={onLabelSelect}
              onClearLabel={onClearLabel}
              showAddButton={true}
              collapsible={true}
              defaultCollapsed={!isLabelsExpanded}
              emailAccountId={emailAccountId}
            />
          ) : (
            // Use static labels
            <>
              <button
                onClick={() => setIsLabelsExpanded(!isLabelsExpanded)}
                className="mb-2 flex w-full items-center gap-1 px-2 text-xs font-semibold uppercase tracking-wider text-gray-600 hover:text-gray-800"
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
                    <p className="px-3 py-2 text-sm text-gray-600">
                      {t('labels.noLabels')}
                    </p>
                  )}
                  {onAddLabel && (
                    <button
                      onClick={onAddLabel}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800"
                    >
                      <PiTag className="h-4 w-4" />
                      <span>{t('sidebar.addLabel')}</span>
                      <PiPlus className="ml-auto h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {/* Manage Labels Button */}
          <button
            onClick={handleManageLabels}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800"
          >
            <PiGear className="h-4 w-4" />
            <span>{t('labels.manageLabels')}</span>
          </button>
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
