'use client';

import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import cn from '@/utils/class-names';
import {
  PiCaretLeft,
  PiCaretRight,
  PiFlag,
  PiFlagFill,
  PiPrinter,
  PiTrash,
  PiArchive,
  PiDotsThreeVertical,
} from 'react-icons/pi';

export interface EmailHeaderProps {
  /** Current email index (1-based) */
  currentIndex: number;
  /** Total number of emails */
  totalEmails: number;
  /** Whether the email is flagged/bookmarked */
  isFlagged?: boolean;
  /** Callback when navigating to previous email */
  onPrevious?: () => void;
  /** Callback when navigating to next email */
  onNext?: () => void;
  /** Callback when back button is clicked (mobile) */
  onBack?: () => void;
  /** Callback when flag button is clicked */
  onToggleFlag?: () => void;
  /** Callback when print button is clicked */
  onPrint?: () => void;
  /** Callback when delete button is clicked */
  onDelete?: () => void;
  /** Callback when archive button is clicked */
  onArchive?: () => void;
  /** Whether to show back button (typically for mobile) */
  showBackButton?: boolean;
  /** Custom class name */
  className?: string;
}

export function EmailHeader({
  currentIndex,
  totalEmails,
  isFlagged = false,
  onPrevious,
  onNext,
  onBack,
  onToggleFlag,
  onPrint,
  onDelete,
  onArchive,
  showBackButton = false,
  className,
}: EmailHeaderProps) {
  const t = useTranslations('email');
  const canGoPrevious = currentIndex > 1;
  const canGoNext = currentIndex < totalEmails;

  return (
    <div
      className={cn(
        'flex items-center justify-between border-b border-gray-200 px-4 py-2.5',
        className
      )}
    >
      {/* Left section: Back button + Navigation */}
      <div className="flex items-center gap-3">
        {showBackButton && (
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900"
            aria-label={t('preview.backToList')}
          >
            <PiCaretLeft className="h-5 w-5" />
          </ActionIcon>
        )}

        {/* Email navigation */}
        <div className="flex items-center gap-1">
          <Tooltip
            content={() => t('preview.previousEmail')}
            placement="bottom"
          >
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onPrevious}
              disabled={!canGoPrevious}
              className={cn(
                'transition-colors',
                canGoPrevious
                  ? 'text-gray-600 hover:text-gray-900'
                  : 'cursor-not-allowed text-gray-300'
              )}
              aria-label={t('preview.previousEmail')}
            >
              <PiCaretLeft className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>

          <span className="min-w-[60px] text-center text-sm text-gray-600">
            {t('preview.emailCounter', {
              current: currentIndex,
              total: totalEmails,
            })}
          </span>

          <Tooltip content={() => t('preview.nextEmail')} placement="bottom">
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onNext}
              disabled={!canGoNext}
              className={cn(
                'transition-colors',
                canGoNext
                  ? 'text-gray-600 hover:text-gray-900'
                  : 'cursor-not-allowed text-gray-300'
              )}
              aria-label={t('preview.nextEmail')}
            >
              <PiCaretRight className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      </div>

      {/* Right section: Action buttons */}
      <div className="flex items-center gap-1">
        <Tooltip
          content={() => (isFlagged ? t('preview.unstar') : t('preview.star'))}
          placement="bottom"
        >
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onToggleFlag}
            className={cn(
              'transition-colors',
              isFlagged
                ? 'text-orange-500 hover:text-orange-600'
                : 'text-gray-500 hover:text-orange-500'
            )}
            aria-label={isFlagged ? t('preview.unstar') : t('preview.star')}
          >
            {isFlagged ? (
              <PiFlagFill className="h-4 w-4" />
            ) : (
              <PiFlag className="h-4 w-4" />
            )}
          </ActionIcon>
        </Tooltip>

        <Tooltip content={() => t('preview.print')} placement="bottom">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onPrint}
            className="text-gray-500 hover:text-gray-700"
            aria-label={t('preview.print')}
          >
            <PiPrinter className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>

        <Tooltip content={() => t('preview.archive')} placement="bottom">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onArchive}
            className="text-gray-500 hover:text-gray-700"
            aria-label={t('preview.archive')}
          >
            <PiArchive className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>

        <Tooltip content={() => t('preview.delete')} placement="bottom">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onDelete}
            className="text-gray-500 hover:text-red-600"
            aria-label={t('preview.delete')}
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>

        <Tooltip content={() => t('preview.moreOptions')} placement="bottom">
          <ActionIcon
            variant="text"
            size="sm"
            className="text-gray-500 hover:text-gray-700"
            aria-label={t('preview.moreOptions')}
          >
            <PiDotsThreeVertical className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
      </div>
    </div>
  );
}

export default EmailHeader;
