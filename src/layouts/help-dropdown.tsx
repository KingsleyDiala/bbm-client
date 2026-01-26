'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Popover } from '@/components/ui/popover';
import { ActionIcon } from '@/components/ui/action-icon';
import { Title } from '@/components/ui/text';
import { useMedia } from '@/hooks/use-media';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ReportIssueModal from '@/app/shared/help-center/report-issue-modal';
import {
  PiQuestion,
  PiWarningCircle,
  PiChatCircleText,
  PiBookOpen,
  PiHeadset,
  PiCaretRight,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import Link from 'next/link';

interface HelpOption {
  id: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  action: 'modal' | 'link';
  href?: string;
}

function HelpMenuContent({
  onClose,
  onReportIssue,
}: {
  onClose: () => void;
  onReportIssue: () => void;
}) {
  const t = useTranslations('helpCenter');

  const helpOptions: HelpOption[] = [
    {
      id: 'report-issue',
      icon: <PiWarningCircle className="h-5 w-5 text-red-500" />,
      label: t('quickHelp.reportIssue'),
      description: t('quickHelp.reportIssueDescription'),
      action: 'modal',
    },
    {
      id: 'faqs',
      icon: <PiChatCircleText className="h-5 w-5 text-blue-500" />,
      label: t('quickHelp.faqs'),
      description: t('quickHelp.faqsDescription'),
      action: 'link',
      href: '/help-center/faqs',
    },
    {
      id: 'guides',
      icon: <PiBookOpen className="h-5 w-5 text-green-500" />,
      label: t('quickHelp.guides'),
      description: t('quickHelp.guidesDescription'),
      action: 'link',
      href: '/help-center/guides',
    },
    {
      id: 'support',
      icon: <PiHeadset className="h-5 w-5 text-purple-500" />,
      label: t('quickHelp.support'),
      description: t('quickHelp.supportDescription'),
      action: 'link',
      href: '/help-center/support',
    },
  ];

  const handleOptionClick = (option: HelpOption) => {
    if (option.action === 'modal' && option.id === 'report-issue') {
      onReportIssue();
    }
    onClose();
  };

  return (
    <div className="w-[280px] text-left sm:w-[320px] rtl:text-right">
      <div className="mb-3 px-4">
        <Title as="h5" className="text-base font-semibold">
          {t('quickHelp.title')}
        </Title>
        <p className="text-xs text-gray-500">{t('quickHelp.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-1 px-2">
        {helpOptions.map((option) => {
          const content = (
            <div
              className={cn(
                'group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-100'
              )}
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 transition-colors group-hover:bg-gray-200">
                {option.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {option.label}
                </p>
                <p className="text-xs text-gray-500">{option.description}</p>
              </div>
              <PiCaretRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-0.5" />
            </div>
          );

          if (option.action === 'link' && option.href) {
            return (
              <Link
                key={option.id}
                href={option.href}
                onClick={() => onClose()}
              >
                {content}
              </Link>
            );
          }

          return (
            <div key={option.id} onClick={() => handleOptionClick(option)}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HelpDropdown() {
  const isMobile = useMedia('(max-width: 480px)', false);
  const [isOpen, setIsOpen] = useState(false);
  const { openModal, closeModal } = useStackedModal();
  const pathname = usePathname();
  const t = useTranslations('helpCenter');

  const handleReportIssue = () => {
    setIsOpen(false);
    // Small delay to allow popover to close before modal opens
    setTimeout(() => {
      openModal(
        <ReportIssueModal
          onClose={closeModal}
          onSuccess={() => {
            // Modal will show success state internally
          }}
        />,
        {
          size: '2xl',
          isDismissible: false,
        }
      );
    }, 100);
  };

  return (
    <Popover
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      content={() => (
        <HelpMenuContent
          onClose={() => setIsOpen(false)}
          onReportIssue={handleReportIssue}
        />
      )}
      shadow="sm"
      placement={isMobile ? 'bottom' : 'bottom-end'}
      className="z-50 px-0 pb-4 pt-4 dark:bg-gray-30 [&>svg]:hidden [&>svg]:dark:fill-gray-100 sm:[&>svg]:inline-flex"
    >
      <ActionIcon
        aria-label={t('quickHelp.title')}
        variant="text"
        className="relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9"
      >
        <PiQuestion className="h-[18px] w-auto" />
      </ActionIcon>
    </Popover>
  );
}
