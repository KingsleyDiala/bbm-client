'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PiX } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import type { RejectLicenseModalProps } from './types';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function RejectLicenseModal({
  license,
  studentName,
  onSubmit,
  onClose,
}: RejectLicenseModalProps) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      showError(t('forms.validation.required'), { title: t('error') });
      return;
    }
    setIsLoading(true);
    try {
      await onSubmit(reason);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          {t('studentClassManagement.rejectLicense')}
        </h2>
        <Button variant="text" onClick={onClose} className="p-2">
          <PiX className="h-5 w-5" />
        </Button>
      </div>

      <p className="mb-4 text-sm text-gray-600">
        {t('studentClassManagement.confirmReject', {
          className: license.class.name,
          studentName,
        })}
      </p>

      <SimpleBar className="max-h-[60vh]">
        <div className="space-y-4 pr-2">
          <Textarea
            color="primary"
            label={`${t('studentClassManagement.rejectionReason')} *`}
            placeholder={t('studentClassManagement.rejectionReasonPlaceholder')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={4}
          />
        </div>
      </SimpleBar>

      {/* Action Buttons */}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          {t('dialogs.buttons.cancel')}
        </Button>
        <Button
          color="danger"
          onClick={handleSubmit}
          isLoading={isLoading}
          disabled={isLoading || !reason.trim()}
        >
          {t('studentClassManagement.rejectLicense')}
        </Button>
      </div>
    </div>
  );
}
