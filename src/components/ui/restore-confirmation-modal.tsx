'use client';

/**
 * RestoreConfirmationModal - Reusable Restore Confirmation Modal
 *
 * A modal that requires users to type a confirmation word (like "restore" or "wiederherstellen")
 * before enabling the restore button. This prevents accidental restorations.
 *
 * @example
 * <RestoreConfirmationModal
 *   title="Restore Student?"
 *   itemName="John Doe"
 *   onConfirm={() => handleRestore()}
 *   onClose={() => closeModal()}
 *   isLoading={isRestoring}
 * />
 */

import React, { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PiWarningCircle, PiArrowCounterClockwise } from 'react-icons/pi';
import cn from '@/utils/class-names';

export interface RestoreConfirmationModalProps {
  /** Modal title */
  title: string;
  /** Description/warning message */
  description?: string;
  /** Name of the item being restored (displayed in confirmation message) */
  itemName?: string;
  /** Confirmation word required (defaults to translation of "restore") */
  confirmWord?: string;
  /** Called when user confirms restoration */
  onConfirm: () => void | Promise<void>;
  /** Called when modal should close */
  onClose: () => void;
  /** Whether restoration is in progress */
  isLoading?: boolean;
  /** Additional className for the container */
  className?: string;
}

export function RestoreConfirmationModal({
  title,
  description,
  itemName,
  confirmWord,
  onConfirm,
  onClose,
  isLoading = false,
  className,
}: RestoreConfirmationModalProps) {
  const t = useTranslations('common');
  const [inputValue, setInputValue] = useState('');
  const [internalLoading, setInternalLoading] = useState(false);

  const loading = isLoading || internalLoading;

  // The word that must be typed to confirm restoration
  const requiredWord = confirmWord || t('restoreConfirmWord');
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
        <PiWarningCircle className="h-8 w-8 text-blue-600" />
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
        {t('restoreConfirmInstruction', { word: requiredWord })}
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
          color="info"
          className="flex-1"
          onClick={handleConfirm}
          disabled={!isConfirmEnabled || loading}
          isLoading={loading}
        >
          <PiArrowCounterClockwise className="mr-2 h-4 w-4" />
          {t('restore')}
        </Button>
      </div>
    </div>
  );
}

export default RestoreConfirmationModal;
