'use client';

import { Badge } from '@/components/ui/badge';
import {
  ComplianceDocumentStatus,
  DOCUMENT_STATUS_LABELS,
} from '@/types/compliance-documents';
import { useLocale } from 'next-intl';
import {
  PiCheckCircle,
  PiClock,
  PiWarningCircle,
  PiXCircle,
  PiHourglass,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

type StatusConfig = {
  color: 'secondary' | 'warning' | 'success' | 'danger' | 'info';
  icon: React.ElementType;
  bgClass: string;
  textClass: string;
};

const STATUS_CONFIG: Record<ComplianceDocumentStatus, StatusConfig> = {
  PENDING_SUBMISSION: {
    color: 'secondary',
    icon: PiHourglass,
    bgClass: 'bg-gray-100 dark:bg-gray-700',
    textClass: 'text-gray-600 dark:text-gray-300',
  },
  PENDING_VERIFICATION: {
    color: 'warning',
    icon: PiClock,
    bgClass: 'bg-amber-50 dark:bg-amber-900/30',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  VERIFIED: {
    color: 'success',
    icon: PiCheckCircle,
    bgClass: 'bg-green-50 dark:bg-green-900/30',
    textClass: 'text-green-600 dark:text-green-400',
  },
  REJECTED: {
    color: 'danger',
    icon: PiXCircle,
    bgClass: 'bg-red-50 dark:bg-red-900/30',
    textClass: 'text-red-600 dark:text-red-400',
  },
  EXPIRED: {
    color: 'danger',
    icon: PiWarningCircle,
    bgClass: 'bg-red-50 dark:bg-red-900/30',
    textClass: 'text-red-600 dark:text-red-400',
  },
};

interface ComplianceStatusBadgeProps {
  status: ComplianceDocumentStatus;
  statusName?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ComplianceStatusBadge({
  status,
  statusName,
  showIcon = true,
  size = 'sm',
  className,
}: ComplianceStatusBadgeProps) {
  const locale = useLocale();
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  // Use provided statusName or fallback to static labels
  const label =
    statusName ||
    DOCUMENT_STATUS_LABELS[status]?.[locale as 'de' | 'en'] ||
    status;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <Badge
      variant="flat"
      color={config.color}
      className={cn(
        'inline-flex items-center gap-1 font-medium',
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon className="h-3.5 w-3.5" />}
      <span>{label}</span>
    </Badge>
  );
}

/**
 * Simple validation status badge for document validation results
 */
interface ValidationStatusBadgeProps {
  status: 'missing' | 'pending' | 'verified' | 'expired' | 'rejected';
  className?: string;
}

const VALIDATION_STATUS_CONFIG: Record<
  ValidationStatusBadgeProps['status'],
  StatusConfig
> = {
  missing: {
    color: 'secondary',
    icon: PiHourglass,
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-600',
  },
  pending: {
    color: 'warning',
    icon: PiClock,
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-600',
  },
  verified: {
    color: 'success',
    icon: PiCheckCircle,
    bgClass: 'bg-green-50',
    textClass: 'text-green-600',
  },
  expired: {
    color: 'danger',
    icon: PiWarningCircle,
    bgClass: 'bg-red-50',
    textClass: 'text-red-600',
  },
  rejected: {
    color: 'danger',
    icon: PiXCircle,
    bgClass: 'bg-red-50',
    textClass: 'text-red-600',
  },
};

export function ValidationStatusBadge({
  status,
  className,
}: ValidationStatusBadgeProps) {
  const config = VALIDATION_STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full p-1',
        config.bgClass,
        config.textClass,
        className
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export default ComplianceStatusBadge;
