'use client';

/**
 * DeleteConfirmationModal - Reusable Delete Confirmation Modal
 *
 * A modal that requires users to type a confirmation word (like "delete" or "löschen")
 * before enabling the delete button. This prevents accidental deletions.
 *
 * @example
 * <DeleteConfirmationModal
 *   title="Delete Customer?"
 *   itemName="John Doe"
 *   onConfirm={() => handleDelete()}
 *   onClose={() => closeModal()}
 *   isLoading={isDeleting}
 * />
 */

import React, { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PiWarningCircle, PiTrash } from 'react-icons/pi';
import cn from '@/utils/class-names';

export interface DeleteConfirmationModalProps {
  /** Modal title */
  title: string;
  /** Description/warning message */
  description?: string;
  /** Name of the item being deleted (displayed in confirmation message) */
  itemName?: string;
  /** Confirmation word required (defaults to translation of "delete") */
  confirmWord?: string;
  /** Called when user confirms deletion */
  onConfirm: () => void | Promise<void>;
  /** Called when modal should close */
  onClose: () => void;
  /** Whether deletion is in progress */
  isLoading?: boolean;
  /** Additional className for the container */
  className?: string;
}

export function DeleteConfirmationModal({
  title,
  description,
  itemName,
  confirmWord,
  onConfirm,
  onClose,
  isLoading = false,
  className,
}: DeleteConfirmationModalProps) {
  const t = useTranslations('common');
  const [inputValue, setInputValue] = useState('');
  const [internalLoading, setInternalLoading] = useState(false);

  const loading = isLoading || internalLoading;

  // The word that must be typed to confirm deletion
  const requiredWord = confirmWord || t('deleteConfirmWord');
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <PiWarningCircle className="h-8 w-8 text-red-600" />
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
        {t('deleteConfirmInstruction', { word: requiredWord })}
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
          color="danger"
          className="flex-1"
          onClick={handleConfirm}
          disabled={!isConfirmEnabled || loading}
          isLoading={loading}
        >
          <PiTrash className="mr-2 h-4 w-4" />
          {t('delete')}
        </Button>
      </div>
    </div>
  );
}

export default DeleteConfirmationModal;
