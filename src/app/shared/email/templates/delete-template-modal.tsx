'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Input } from 'rizzui';
import { Spinner } from '@heroui/react';
import { PiWarning } from 'react-icons/pi';

interface DeleteTemplateModalProps {
  templateName: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export function DeleteTemplateModal({
  templateName,
  onConfirm,
  onClose,
}: DeleteTemplateModalProps) {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Check if confirmation text matches
  const isConfirmed = confirmText.toLowerCase() === 'delete';

  const handleConfirm = useCallback(async () => {
    if (isConfirmed && !isDeleting) {
      setIsDeleting(true);
      try {
        await onConfirm();
      } catch (error) {
        console.error('Delete failed:', error);
        setIsDeleting(false);
      }
    }
  }, [isConfirmed, isDeleting, onConfirm]);

  // Handle Enter key in input
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      }
    },
    [handleConfirm]
  );

  return (
    <div>
      {/* Icon and Title */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <PiWarning className="h-6 w-6 text-red-600" />
        </div>
        <h2 className="text-xl font-semibold text-red-600">
          {t('templates.deleteTemplate')}
        </h2>
      </div>

      {/* Warning Message */}
      <div className="mb-6 space-y-3">
        <p className="text-gray-700">
          {t('templates.deleteConfirmationMessage')}
        </p>
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="font-medium text-gray-900">{templateName}</p>
        </div>
        <p className="text-sm text-gray-600">{t('templates.deleteWarning')}</p>
      </div>

      {/* Confirmation Input */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-gray-900">
          {t('templates.deleteInputLabel')}
        </label>
        <Input
          placeholder={t('templates.deleteInputPlaceholder')}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          disabled={isDeleting}
          color={confirmText && !isConfirmed ? 'danger' : 'primary'}
        />
        {confirmText && !isConfirmed && (
          <p className="mt-1 text-sm text-red-600">
            {t('templates.deleteInputError')}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isDeleting}>
          {tCommon('cancel')}
        </Button>
        <Button
          color="danger"
          onClick={handleConfirm}
          disabled={!isConfirmed || isDeleting}
        >
          {isDeleting ? (
            <>
              <Spinner size="sm" className="me-2" />
              {t('templates.deleting')}
            </>
          ) : (
            tCommon('delete')
          )}
        </Button>
      </div>
    </div>
  );
}

export default DeleteTemplateModal;
