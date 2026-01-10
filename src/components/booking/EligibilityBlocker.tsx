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
  { icon: React.ElementType; iconColor: string; bgColor: string }
> = {
  documents_unsigned: {
    icon: PiFileText,
    iconColor: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
  balance_exceeded: {
    icon: PiWallet,
    iconColor: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  booking_restricted: {
    icon: PiWarningCircle,
    iconColor: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  no_class_assigned: {
    icon: PiTag,
    iconColor: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  no_price_list: {
    icon: PiTag,
    iconColor: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  no_instructors: {
    icon: PiUser,
    iconColor: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  account_inactive: {
    icon: PiWarningCircle,
    iconColor: 'text-gray-500',
    bgColor: 'bg-gray-500/10',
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
    iconColor: 'text-gray-500',
    bgColor: 'bg-gray-500/10',
  };
  const Icon = config.icon;

  const isBlockingIssue =
    issue.type === 'booking_restricted' || issue.type === 'balance_exceeded';

  return (
    <motion.div
      variants={cardVariants}
      className={cn(
        'rounded-xl border p-4 bg-gray-100',
        isBlockingIssue
          ? 'border-red-500/30'
          : 'border-yellow-500/30'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
            config.bgColor
          )}
        >
          <Icon className={cn('h-5 w-5', config.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-1000">{issue.message}</p>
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
        <h2 className="text-lg font-semibold text-gray-1000">
          {t('eligibility.title')}
        </h2>
        <Button variant="text" className="text-gray-600" onClick={onClose}>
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
            hasBlockingIssue ? 'bg-red-500/15' : 'bg-yellow-500/15'
          )}
        >
          <PiWarningCircle
            className={cn(
              'h-10 w-10',
              hasBlockingIssue ? 'text-red-500' : 'text-yellow-500'
            )}
          />
        </div>

        {/* Title */}
        <h3 className="mt-4 text-xl font-semibold text-gray-1000">
          {t('eligibility.cannotBook')}
        </h3>

        {/* Description */}
        <p className="mt-2 text-center text-gray-600">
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
