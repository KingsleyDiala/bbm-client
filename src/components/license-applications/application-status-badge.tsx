'use client';

import { Badge } from '@/components/ui/badge';
import {
  ApplicationStatus,
  APPLICATION_STATUS_LABELS,
} from '@/types/license-application';
import { useLocale } from 'next-intl';
import {
  PiCheckCircle,
  PiClock,
  PiWarningCircle,
  PiXCircle,
  PiHourglass,
  PiPaperPlaneTilt,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

type StatusConfig = {
  color: 'secondary' | 'warning' | 'success' | 'danger' | 'info';
  icon: React.ElementType;
  bgClass: string;
  textClass: string;
};

const STATUS_CONFIG: Record<ApplicationStatus, StatusConfig> = {
  [ApplicationStatus.NOT_STARTED]: {
    color: 'secondary',
    icon: PiHourglass,
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-600',
  },
  [ApplicationStatus.DOCUMENTS_PENDING]: {
    color: 'warning',
    icon: PiClock,
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-600',
  },
  [ApplicationStatus.SUBMITTED]: {
    color: 'info',
    icon: PiPaperPlaneTilt,
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-600',
  },
  [ApplicationStatus.APPROVED]: {
    color: 'success',
    icon: PiCheckCircle,
    bgClass: 'bg-green-50',
    textClass: 'text-green-600',
  },
  [ApplicationStatus.REJECTED]: {
    color: 'danger',
    icon: PiXCircle,
    bgClass: 'bg-red-50',
    textClass: 'text-red-600',
  },
  [ApplicationStatus.EXPIRED]: {
    color: 'warning',
    icon: PiWarningCircle,
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-600',
  },
};

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus;
  statusName?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ApplicationStatusBadge({
  status,
  statusName,
  showIcon = true,
  size = 'sm',
  className,
}: ApplicationStatusBadgeProps) {
  const locale = useLocale();
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  // Use provided statusName or fallback to static labels
  const label =
    statusName ||
    APPLICATION_STATUS_LABELS[status]?.[locale as 'de' | 'en'] ||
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

export default ApplicationStatusBadge;
