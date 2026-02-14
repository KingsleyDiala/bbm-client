'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Title, Text } from '@/components/ui/text';
import { Button, Input } from 'rizzui';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import {
  PiDownloadSimple,
  PiEnvelope,
  PiPrinter,
  PiX,
  PiCheckCircle,
  PiPaperPlaneRight,
} from 'react-icons/pi';
import { HiDotsVertical } from 'react-icons/hi';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useCommonTranslation } from '@/hooks/use-translation';
import excuseLettersApi from '@/data/api/fs-manager/excuse-letters-api';
import type { TGenerateExcuseLetterParams } from '@/types/excuse-letters';
import cn from '@/utils/class-names';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// Dynamically import dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

interface ExcuseLetterPreviewModalProps {
  studentId: string;
  studentName: string;
  studentEmail?: string;
  params: TGenerateExcuseLetterParams;
  previewData: {
    base64: string;
    filename: string;
  };
  onClose?: VoidFunction;
  closeModal?: VoidFunction;
}

const ExcuseLetterPreviewModal = ({
  studentId,
  studentName,
  studentEmail,
  params,
  previewData,
  onClose,
  closeModal,
}: ExcuseLetterPreviewModalProps): JSX.Element => {
  const handleClose = onClose || closeModal || (() => {});
  const { t: tCommon } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(studentEmail || '');
  const [emailSent, setEmailSent] = useState(false);

  // Send email mutation
  const sendEmailMutation = useMutation({
    mutationFn: async () => {
      const response = await excuseLettersApi.sendEmail(studentId, {
        ...params,
        recipientEmail,
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || tCommon('excuseLetter.emailSent'));
      setEmailSent(true);
      setShowEmailForm(false);
      setRecipientEmail('');
    },
    onError: (err: any) => {
      showError(
        err?.response?.data?.message ||
          err?.message ||
          tCommon('excuseLetter.emailError'),
        { title: tCommon('error') }
      );
    },
  });

  const handleDownload = () => {
    excuseLettersApi.downloadFromBase64(
      previewData.base64,
      previewData.filename
    );
    toast.success(tCommon('excuseLetter.downloadStarted'));
  };

  const handlePrint = () => {
    excuseLettersApi.printFromBase64(previewData.base64);
  };

  const handleSendEmail = () => {
    if (!recipientEmail) {
      showError(tCommon('excuseLetter.emailRequired'), {
        title: tCommon('error'),
      });
      return;
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      showError(tCommon('excuseLetter.invalidEmail'), {
        title: tCommon('error'),
      });
      return;
    }
    sendEmailMutation.mutate();
  };

  const pdfDataUrl = `data:application/pdf;base64,${previewData.base64}`;

  return (
    <div className="flex h-[85vh] w-full flex-col">
      {/* Header with Title and Actions */}
      <div className="flex shrink-0 flex-col gap-3 border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <Title as="h3" className="text-lg">
              {tCommon('excuseLetter.preview')}
            </Title>
            <Text className="text-sm text-gray-500">{studentName}</Text>
          </div>

          {/* Action Menu and Close Button */}
          <div className="flex items-center gap-2">
            <DropdownMenuComponent
              button={
                <Tooltip
                  size="sm"
                  content={() => tCommon('excuseLetter.actions')}
                  placement="top"
                  color="invert"
                >
                  <ActionIcon
                    tag="span"
                    size="sm"
                    variant="outline"
                    className="cursor-pointer hover:!border-primary hover:text-primary"
                  >
                    <HiDotsVertical className="h-4 w-4 opacity-60" />
                  </ActionIcon>
                </Tooltip>
              }
              section={[
                {
                  title: tCommon('excuseLetter.actions'),
                  dropdownItems: [
                    {
                      title: tCommon('excuseLetter.download'),
                      description: tCommon('excuseLetter.downloadDesc'),
                      startContent: (
                        <PiDownloadSimple className={cn(iconClasses)} />
                      ),
                      onClick: handleDownload,
                      color: 'primary',
                    },
                    {
                      title: tCommon('excuseLetter.print'),
                      description: tCommon('excuseLetter.printDesc'),
                      startContent: <PiPrinter className={cn(iconClasses)} />,
                      onClick: handlePrint,
                      color: 'primary',
                    },
                    {
                      title: tCommon('excuseLetter.sendEmail'),
                      description: tCommon('excuseLetter.sendEmailDesc'),
                      startContent: <PiEnvelope className={cn(iconClasses)} />,
                      onClick: () => setShowEmailForm(!showEmailForm),
                      color: 'primary',
                    },
                  ],
                },
              ]}
            />

            <Tooltip
              size="sm"
              content={() => tCommon('close')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                onClick={handleClose}
                className="cursor-pointer hover:!border-gray-400 hover:text-gray-600"
              >
                <PiX className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          </div>
        </div>

        {/* Email Form (Expandable) */}
        {showEmailForm && (
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  color="primary"
                  label={tCommon('excuseLetter.recipientEmail')}
                  placeholder={tCommon(
                    'excuseLetter.recipientEmailPlaceholder'
                  )}
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  disabled={sendEmailMutation.isPending}
                />
              </div>
              <Button
                color="primary"
                onClick={handleSendEmail}
                isLoading={sendEmailMutation.isPending}
                disabled={sendEmailMutation.isPending || !recipientEmail}
                className="whitespace-nowrap"
              >
                <PiPaperPlaneRight className="mr-2 h-4 w-4" />
                {tCommon('excuseLetter.send')}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowEmailForm(false);
                  setRecipientEmail('');
                }}
                disabled={sendEmailMutation.isPending}
              >
                {tCommon('cancel')}
              </Button>
            </div>
          </div>
        )}

        {/* Success Message */}
        {emailSent && (
          <div className="rounded-lg bg-green-50 px-4 py-3">
            <div className="flex items-center gap-2 text-green-700">
              <PiCheckCircle className="h-5 w-5" />
              <Text className="text-sm font-medium">
                {tCommon('excuseLetter.emailSentSuccess')}
              </Text>
            </div>
          </div>
        )}
      </div>

      {/* PDF Preview - Takes all remaining space */}
      <div className="mt-4 flex-1 overflow-hidden">
        <iframe
          src={pdfDataUrl}
          className="h-full w-full rounded-lg border border-gray-200 bg-gray-0"
          title={tCommon('excuseLetter.preview')}
        />
      </div>
    </div>
  );
};

export default ExcuseLetterPreviewModal;
