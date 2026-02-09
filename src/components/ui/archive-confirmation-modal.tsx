'use client';

/**
 * ArchiveConfirmationModal - Reusable Archive Confirmation Modal
 *
 * A modal that requires users to type a confirmation word (like "archive" or "archivieren")
 * before enabling the archive button. This prevents accidental archiving.
 *
 * @example
 * <ArchiveConfirmationModal
 *   title="Archive Student?"
 *   itemName="John Doe"
 *   onConfirm={() => handleArchive()}
 *   onClose={() => closeModal()}
 *   isLoading={isArchiving}
 * />
 */

import React, { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PiWarningCircle, PiArchive } from 'react-icons/pi';
import cn from '@/utils/class-names';

export interface ArchiveConfirmationModalProps {
  /** Modal title */
  title: string;
  /** Description/warning message */
  description?: string;
  /** Name of the item being archived (displayed in confirmation message) */
  itemName?: string;
  /** Confirmation word required (defaults to translation of "archive") */
  confirmWord?: string;
  /** Called when user confirms archiving */
  onConfirm: () => void | Promise<void>;
  /** Called when modal should close */
  onClose: () => void;
  /** Whether archiving is in progress */
  isLoading?: boolean;
  /** Additional className for the container */
  className?: string;
}

export function ArchiveConfirmationModal({
  title,
  description,
  itemName,
  confirmWord,
  onConfirm,
  onClose,
  isLoading = false,
  className,
}: ArchiveConfirmationModalProps) {
  const t = useTranslations('common');
  const [inputValue, setInputValue] = useState('');
  const [internalLoading, setInternalLoading] = useState(false);

  const loading = isLoading || internalLoading;

  // The word that must be typed to confirm archiving
  const requiredWord = confirmWord || t('archiveConfirmWord');
  const isConfirmEnabled =
    inputValue.toLowerCase() === requiredWord.toLowerCase();

  const handleConfirm = useCallback(async () => {
    if (!isConfirmEnabled || loading) return;
    setInternalLoading(true);
    try {
      await onConfirm();
    } finally {
      setInternalLoading(false);
    }
  }, [isConfirmEnabled, loading, onConfirm]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && isConfirmEnabled && !loading) {
        handleConfirm();
      }
    },
    [isConfirmEnabled, loading, handleConfirm]
  );

  return (
    <div className={cn('flex flex-col', className)}>
      {/* Warning Icon */}
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
        <PiWarningCircle className="h-8 w-8 text-amber-600" />
      </div>

      {/* Title */}
      <h3 className="mt-4 text-center text-lg font-semibold text-gray-1000">
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p className="mt-2 text-center text-gray-600">{description}</p>
      )}

      {/* Item name highlight */}
      {itemName && (
        <div className="mt-3 rounded-lg bg-gray-100 p-3 text-center">
          <span className="font-medium text-gray-900">{itemName}</span>
        </div>
      )}

      {/* Confirmation instruction */}
      <p className="mt-4 text-center text-sm text-gray-600">
        {t('archiveConfirmInstruction', { word: requiredWord })}
      </p>

      {/* Confirmation input */}
      <div className="mt-3">
        <Input
          color="primary"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={requiredWord}
          disabled={loading}
          className="text-center"
          autoFocus
        />
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onClose}
          disabled={loading}
        >
          {t('cancel')}
        </Button>
        <Button
          variant="solid"
          color="warning"
          className="flex-1"
          onClick={handleConfirm}
          disabled={!isConfirmEnabled || loading}
          isLoading={loading}
        >
          <PiArchive className="mr-2 h-4 w-4" />
          {t('archive')}
        </Button>
      </div>
    </div>
  );
}

export default ArchiveConfirmationModal;
