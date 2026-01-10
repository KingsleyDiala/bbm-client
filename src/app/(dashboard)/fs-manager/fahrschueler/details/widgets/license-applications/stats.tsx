'use client';

import React from 'react';
import cn from '@/utils/class-names';
import {
  TLicenseApplication,
  ApplicationStatus,
} from '@/types/license-application';
import { useTranslations } from 'next-intl';
import { PiFiles, PiCheckCircle, PiClock, PiXCircle } from 'react-icons/pi';

interface StatsCardsProps {
  applications: TLicenseApplication[];
  isLoading?: boolean;
  className?: string;
}

export default function LicenseApplicationStats({
  applications,
  isLoading,
  className,
}: StatsCardsProps) {
  const t = useTranslations('licenseApplications');

  const stats = React.useMemo(() => {
    const total = applications.length;
    const approved = applications.filter(
      (a) => a.status === ApplicationStatus.APPROVED
    ).length;
    const pending = applications.filter(
      (a) =>
        a.status === ApplicationStatus.NOT_STARTED ||
        a.status === ApplicationStatus.DOCUMENTS_PENDING ||
        a.status === ApplicationStatus.SUBMITTED
    ).length;
    const rejected = applications.filter(
      (a) =>
        a.status === ApplicationStatus.REJECTED ||
        a.status === ApplicationStatus.EXPIRED
    ).length;

    return { total, approved, pending, rejected };
  }, [applications]);

  const cards = [
    {
      title: t('stats.total'),
      value: stats.total,
      icon: PiFiles,
      color:
        'bg-gray-50 border-1 dark:bg-gray-50 border-gray-300 text-gray-600',
      iconBg: 'bg-gray-200',
    },
    {
      title: t('stats.approved'),
      value: stats.approved,
      icon: PiCheckCircle,
      color:
        'bg-green-50 border-1 border-green-500 dark:bg-green-600/10 text-green-600',
      iconBg: 'bg-green-100',
    },
    {
      title: t('stats.pending'),
      value: stats.pending,
      icon: PiClock,
      color:
        'bg-amber-50 border-1 border-amber-500 dark:bg-amber-600/10 text-amber-600',
      iconBg: 'bg-amber-100',
    },
    {
      title: t('stats.rejected'),
      value: stats.rejected,
      icon: PiXCircle,
      color:
        'bg-red-50 dark:bg-red-600/10 border-1 border-red-500 text-red-600',
      iconBg: 'bg-red-100',
    },
  ];

  if (isLoading) {
    return (
      <div
        className={cn('mb-4 grid grid-cols-2 gap-3 md:grid-cols-4', className)}
      >
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn('mb-4 grid grid-cols-2 gap-3 md:grid-cols-4', className)}
    >
      {cards.map((card) => (
        <div
          key={card.title}
          className={cn('flex items-center gap-3 rounded-lg p-3', card.color)}
        >
          <div className={cn('rounded-lg p-2', card.iconBg)}>
            <card.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs font-medium opacity-80">{card.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
