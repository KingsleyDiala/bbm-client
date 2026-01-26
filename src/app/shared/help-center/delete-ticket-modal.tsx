'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Input } from 'rizzui';
import { PiWarning, PiTrash } from 'react-icons/pi';

interface DeleteTicketModalProps {
  ticketId: string;
  ticketTitle: string;
  onClose: () => void;
  onDelete: (ticketId: string) => Promise<void>;
}

export default function DeleteTicketModal({
  ticketId,
  ticketTitle,
  onClose,
  onDelete,
}: DeleteTicketModalProps) {
  const t = useTranslations('helpCenter');
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmWord = t('support.deleteConfirm.confirmWord');
  const isConfirmed = confirmText.toLowerCase() === confirmWord.toLowerCase();

  const handleDelete = async () => {
    if (!isConfirmed) return;

    setIsDeleting(true);
    setError(null);

    try {
      await onDelete(ticketId);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('support.deleteConfirm.error')
      );
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-1">
      {/* Warning Icon */}
      <div className="mb-4 flex justify-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
          <PiWarning className="h-7 w-7 text-red-600" />
        </div>
      </div>

      {/* Title */}
      <h2 className="mb-2 text-center text-lg font-semibold text-gray-900">
        {t('support.deleteConfirm.title')}
      </h2>

      {/* Description */}
      <p className="mb-4 text-center text-sm text-gray-600">
        {t('support.deleteConfirm.description')}
      </p>

      {/* Ticket Info */}
      <div className="mb-4 rounded-lg bg-gray-50 p-3">
        <p className="text-xs text-gray-500">{t('support.table.subject')}</p>
        <p className="truncate text-sm font-medium text-gray-900">
          {ticketTitle}
        </p>
      </div>

      {/* Confirmation Input */}
      <div className="mb-4">
        <label className="mb-2 block text-sm text-gray-700">
          {t('support.deleteConfirm.typeToConfirm', { word: confirmWord })}
        </label>
        <Input
          color="primary"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={confirmWord}
          className="w-full"
          disabled={isDeleting}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onClose}
          disabled={isDeleting}
        >
          {t('support.deleteConfirm.cancel')}
        </Button>
        <Button
          color="danger"
          className="flex-1"
          onClick={handleDelete}
          disabled={!isConfirmed || isDeleting}
          isLoading={isDeleting}
        >
          <PiTrash className="mr-2 h-4 w-4" />
          {t('support.deleteConfirm.deleteButton')}
        </Button>
      </div>
    </div>
  );
}
