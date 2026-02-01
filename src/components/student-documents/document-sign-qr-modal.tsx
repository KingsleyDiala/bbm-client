'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from 'rizzui';
import { Clock, QrCode as QrCodeIcon } from 'lucide-react';
import cn from '@/utils/class-names';
import studentApiHelper from '@/data/api/helper/fahrschule/students-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

interface SignSession {
  token: string;
  expires_at: string;
}

interface DocumentSignQRModalContentProps {
  onClose: () => void;
  studentId: string;
  studentName: string;
  documentIds?: string[];
}

/**
 * Document Sign QR Modal Content
 * Use with useStackedModal().openModal()
 *
 * @example
 * const { openModal, closeModal } = useStackedModal();
 * openModal(
 *   <DocumentSignQRModalContent
 *     onClose={closeModal}
 *     studentId={student.id}
 *     studentName={`${student.first_name} ${student.last_name}`}
 *   />,
 *   { size: 'lg' }
 * );
 */
export function DocumentSignQRModalContent({
  onClose,
  studentId,
  studentName,
  documentIds,
}: DocumentSignQRModalContentProps) {
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();
  const [session, setSession] = useState<SignSession | null>(null);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds (matches backend expiry)
  const [isLoading, setIsLoading] = useState(false);
  const hasExpiredRef = useRef(false);
  const hasInitializedRef = useRef(false);

  const generateSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await studentApiHelper.generateDocumentSignSession({
        student_id: studentId,
        document_ids: documentIds || [],
      });
      // Reset expiration ref BEFORE setting new session to ensure countdown restarts
      hasExpiredRef.current = false;
      setSession(response.data.data);
      setTimeLeft(1200); // Reset to 20 minutes
    } catch (error: any) {
      showError(error.response?.data?.message || 'Failed to generate QR code', {
        title: t('error'),
      });
      // Defer onClose to avoid setState during render warning
      setTimeout(() => onClose(), 0);
    } finally {
      setIsLoading(false);
    }
  }, [studentId, documentIds, showError, t, onClose]);

  // Generate session when modal opens (only once)
  useEffect(() => {
    if (!hasInitializedRef.current && !session) {
      hasInitializedRef.current = true;
      generateSession();
    }
  }, [session, generateSession]);

  // Countdown timer
  useEffect(() => {
    if (!session || hasExpiredRef.current) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Only show error once
          if (!hasExpiredRef.current) {
            hasExpiredRef.current = true;
            showError(t('studentDocuments.qrExpired') || 'QR code expired', {
              title: t('error'),
            });
            // Defer onClose to avoid setState during render warning
            setTimeout(() => onClose(), 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [session, onClose, showError, t]);

  const handleClose = () => {
    setSession(null);
    setTimeLeft(1200);
    onClose();
  };

  const qrData = session
    ? `babm://admin/sign-documents?token=${session.token}`
    : '';
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isExpiringSoon = timeLeft < 300; // Less than 5 minutes

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header - Fixed at top */}
      <div className="mb-4 flex-shrink-0">
        <h2 className="text-2xl font-bold text-gray-1000">
          {t('studentDocuments.signDocuments')}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {t('studentDocuments.scanQRInstruction')}
        </p>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Student Info */}
        <div className="mb-6 rounded-lg bg-gray-100 p-4">
          <p className="text-sm text-gray-600">{t('student')}</p>
          <p className="text-lg font-semibold text-gray-1000">{studentName}</p>
        </div>

        {/* QR Code */}
        {isLoading ? (
          <div className="flex h-80 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
          </div>
        ) : session ? (
          <div className="mb-6">
            <div className="mx-auto flex w-fit flex-col items-center justify-center rounded-2xl bg-gray-0 p-8 shadow-lg">
              <QRCodeSVG
                value={qrData}
                size={300}
                level="H"
                includeMargin
                className="rounded-lg"
              />
            </div>
          </div>
        ) : null}

        {/* Timer */}
        {session && (
          <div
            className={cn(
              'mb-6 flex items-center justify-center gap-2 rounded-lg p-4',
              isExpiringSoon ? 'bg-red-50' : 'bg-blue-50'
            )}
          >
            <Clock
              className={cn(
                'h-5 w-5',
                isExpiringSoon ? 'text-red-600' : 'text-blue-600'
              )}
            />
            <p
              className={cn(
                'text-lg font-semibold',
                isExpiringSoon ? 'text-red-600' : 'text-blue-600'
              )}
            >
              {t('studentDocuments.expiresIn', {
                time: `${minutes}:${seconds.toString().padStart(2, '0')}`,
              })}
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="mb-6 rounded-lg border border-gray-200 p-4">
          <h3 className="mb-2 font-semibold text-gray-1000">
            {t('studentDocuments.instructions')}:
          </h3>
          <ol className="list-inside list-decimal space-y-1 text-sm text-gray-600">
            <li>{t('studentDocuments.instruction1')}</li>
            <li>{t('studentDocuments.instruction2')}</li>
            <li>{t('studentDocuments.instruction3')}</li>
            <li>{t('studentDocuments.instruction4')}</li>
            <li>{t('studentDocuments.instruction5')}</li>
          </ol>
        </div>
      </div>

      {/* Actions - Fixed at bottom */}
      <div className="flex flex-shrink-0 gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={handleClose} className="flex-1">
          {t('close')}
        </Button>
        <Button
          onClick={generateSession}
          disabled={isLoading}
          className="flex-1"
          color="primary"
        >
          <QrCodeIcon className="mr-2 h-4 w-4" />
          {t('studentDocuments.regenerateQR')}
        </Button>
      </div>
    </div>
  );
}
