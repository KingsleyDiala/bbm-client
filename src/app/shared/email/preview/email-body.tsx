'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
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

/**
 * Safely render HTML content with basic sanitization
 * In production, consider using a library like DOMPurify
 */
function sanitizeHtml(html: string): string {
  // Basic sanitization - remove script tags and event handlers
  // For production, use a proper sanitization library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '');
}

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
  const sanitizedContent = useMemo(
    () => sanitizeHtml(htmlContent),
    [htmlContent]
  );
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
                <p className="truncate text-sm text-gray-500">{sender.email}</p>
              </div>
              <span className="flex-shrink-0 text-sm text-gray-500">
                {formattedDate}
              </span>
            </div>

            {/* Recipients */}
            {to.length > 0 && (
              <div className="mt-2 flex items-start gap-2 text-sm">
                <span className="flex-shrink-0 text-gray-500">
                  {t('compose.to')}:
                </span>
                <span className="text-gray-700">{to.join(', ')}</span>
              </div>
            )}

            {cc.length > 0 && (
              <div className="mt-1 flex items-start gap-2 text-sm">
                <span className="flex-shrink-0 text-gray-500">
                  {t('compose.cc')}:
                </span>
                <span className="text-gray-700">{cc.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Subject */}
        <h2 className="text-xl font-semibold text-gray-900">{subject}</h2>
      </div>

      {/* Email content */}
      <div className="flex-1 px-6 py-6">
        <div
          className="prose prose-gray prose-headings:text-gray-900
            prose-p:text-gray-700
            prose-a:text-primary
            hover:prose-a:text-primary/80 prose-strong:text-gray-900
            prose-img:max-w-full
            prose-img:rounded-lg prose-code:rounded
            prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:text-gray-800 prose-pre:bg-gray-100
            prose-blockquote:border-l-primary
            prose-blockquote:text-gray-600 max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />
      </div>
    </motion.div>
  );
}

export default EmailBody;
