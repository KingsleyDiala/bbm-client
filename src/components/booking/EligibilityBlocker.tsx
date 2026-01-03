'use client';

/**
 * EligibilityBlocker - Pre-Booking Eligibility Check UI
 *
 * Displayed when a student is not eligible to make bookings.
 * Shows the reason and provides action buttons to resolve issues.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  PiWarningCircle,
  PiFileText,
  PiWallet,
  PiUser,
  PiTag,
  PiX,
  PiArrowRight,
} from 'react-icons/pi';
import { useRouter } from 'next/navigation';
import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';

import { EligibilityIssue, EligibilityIssueType } from '@/store/booking';
import { fadeVariants, staggerContainer, cardVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface EligibilityBlockerProps {
  issues: EligibilityIssue[];
  onClose: () => void;
}

// ============================================================================
// Issue Configuration
// ============================================================================

const ISSUE_CONFIG: Record<
  EligibilityIssueType,
  { icon: React.ElementType; color: string }
> = {
  documents_unsigned: {
    icon: PiFileText,
    color: 'bg-orange-100 text-orange-700',
  },
  balance_exceeded: {
    icon: PiWallet,
    color: 'bg-red-100 text-red-700',
  },
  booking_restricted: {
    icon: PiWarningCircle,
    color: 'bg-red-100 text-red-700',
  },
  no_class_assigned: {
    icon: PiTag,
    color: 'bg-yellow-100 text-yellow-700',
  },
  no_price_list: {
    icon: PiTag,
    color: 'bg-yellow-100 text-yellow-700',
  },
  no_instructors: {
    icon: PiUser,
    color: 'bg-yellow-100 text-yellow-700',
  },
  account_inactive: {
    icon: PiWarningCircle,
    color: 'bg-gray-100 text-gray-700',
  },
};

// ============================================================================
// Issue Card
// ============================================================================

interface IssueCardProps {
  issue: EligibilityIssue;
  onAction?: () => void;
}

function IssueCard({ issue, onAction }: IssueCardProps) {
  const config = ISSUE_CONFIG[issue.type] || {
    icon: PiWarningCircle,
    color: 'bg-gray-100 text-gray-700',
  };
  const Icon = config.icon;

  return (
    <motion.div
      variants={cardVariants}
      className={cn(
        'rounded-xl border p-4',
        issue.type === 'booking_restricted' || issue.type === 'balance_exceeded'
          ? 'border-red-200 bg-red-50'
          : 'border-yellow-200 bg-yellow-50'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
            config.color
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900">{issue.message}</p>
          {issue.actionUrl && issue.actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80"
            >
              {issue.actionLabel}
              <PiArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function EligibilityBlocker({
  issues,
  onClose,
}: EligibilityBlockerProps) {
  const t = useTranslations('booking');
  const router = useRouter();

  // Handle action navigation
  const handleAction = (issue: EligibilityIssue) => {
    if (issue.actionUrl) {
      onClose();
      router.push(issue.actionUrl);
    }
  };

  // Determine severity
  const hasBlockingIssue = issues.some(
    i => i.type === 'booking_restricted' || i.type === 'balance_exceeded'
  );

  return (
    <div className="flex h-full flex-col rounded-2xl bg-gray-0">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('eligibility.title')}
        </h2>
        <Button variant="text" className="text-gray-500" onClick={onClose}>
          <PiX className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <motion.div
        variants={fadeVariants}
        initial="initial"
        animate="animate"
        className="flex flex-1 flex-col items-center justify-center p-6"
      >
        {/* Icon */}
        <div
          className={cn(
            'flex h-20 w-20 items-center justify-center rounded-full',
            hasBlockingIssue ? 'bg-red-100' : 'bg-yellow-100'
          )}
        >
          <PiWarningCircle
            className={cn(
              'h-10 w-10',
              hasBlockingIssue ? 'text-red-600' : 'text-yellow-600'
            )}
          />
        </div>

        {/* Title */}
        <h3 className="mt-4 text-xl font-semibold text-gray-900">
          {t('eligibility.cannotBook')}
        </h3>

        {/* Description */}
        <p className="mt-2 text-center text-gray-500">
          {t('eligibility.resolveIssues')}
        </p>

        {/* Issues list */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mt-6 w-full max-w-md space-y-3"
        >
          {issues.map((issue, index) => (
            <IssueCard
              key={`${issue.type}-${index}`}
              issue={issue}
              onAction={() => handleAction(issue)}
            />
          ))}
        </motion.div>
      </motion.div>

      {/* Footer */}
      <div className="border-t border-gray-200 px-6 py-4">
        <Button variant="outline" className="w-full" onClick={onClose}>
          {t('eligibility.close')}
        </Button>
      </div>
    </div>
  );
}
