'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Letter } from 'react-letter';
import { Avatar } from '@/components/ui/avatar';
import cn from '@/utils/class-names';

export interface EmailSender {
  name: string;
  email: string;
  avatar?: string;
}

export interface EmailBodyProps {
  /** Email sender information */
  sender: EmailSender;
  /** Email subject */
  subject: string;
  /** Email date/time */
  date: Date;
  /** Email HTML content */
  htmlContent: string;
  /** Recipients (To field) */
  to?: string[];
  /** CC recipients */
  cc?: string[];
  /** Custom class name */
  className?: string;
}

// Animation variants for email content transitions
const contentVariants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.15,
    },
  },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(
  date: Date,
  t: (key: string, params?: Record<string, string>) => string
): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  const timeStr = date.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (days === 0) {
    return t('preview.dateToday', { time: timeStr });
  } else if (days === 1) {
    return t('preview.dateYesterday', { time: timeStr });
  } else {
    return date.toLocaleDateString('de-DE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

export function EmailBody({
  sender,
  subject,
  date,
  htmlContent,
  to = [],
  cc = [],
  className,
}: EmailBodyProps) {
  const t = useTranslations('email');
  const formattedDate = useMemo(() => formatDate(date, t), [date, t]);

  return (
    <motion.div
      variants={contentVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn('flex flex-col', className)}
    >
      {/* Email metadata section */}
      <div className="border-b border-gray-200 px-6 py-4">
        {/* Sender info row */}
        <div className="mb-4 flex items-start gap-4">
          {/* Avatar */}
          {sender.avatar ? (
            <Avatar
              src={sender.avatar}
              name={sender.name}
              size="lg"
              className="flex-shrink-0"
            />
          ) : (
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
              {getInitials(sender.name)}
            </div>
          )}

          {/* Sender details */}
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-semibold text-gray-900">
                  {sender.name}
                </h3>
                <p className="truncate text-sm text-gray-600">{sender.email}</p>
              </div>
              <span className="flex-shrink-0 text-sm text-gray-600">
                {formattedDate}
              </span>
            </div>

            {/* Recipients */}
            {to.length > 0 && (
              <div className="mt-2 flex items-start gap-2 text-sm">
                <span className="flex-shrink-0 text-gray-600">
                  {t('compose.to')}:
                </span>
                <span className="text-gray-800">{to.join(', ')}</span>
              </div>
            )}

            {cc.length > 0 && (
              <div className="mt-1 flex items-start gap-2 text-sm">
                <span className="flex-shrink-0 text-gray-600">
                  {t('compose.cc')}:
                </span>
                <span className="text-gray-800">{cc.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Subject */}
        <h2 className="text-xl font-semibold text-gray-900">{subject}</h2>
      </div>

      {/* Email content — rendered with react-letter for faithful display */}
      <div className="flex-1 bg-gray-100 px-6 py-6">
        <div className="email-content-wrapper">
          <Letter html={htmlContent} className="max-w-none" />
        </div>
      </div>
    </motion.div>
  );
}

export default EmailBody;
