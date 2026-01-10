'use client';

import React from 'react';
import cn from '@/utils/class-names';
import {
  TLicenseApplication,
  ApplicationStatus,
  getDaysUntilExpiry,
} from '@/types/license-application';
import { useTranslations } from 'next-intl';
import { PiWarning, PiWarningCircle, PiXCircle } from 'react-icons/pi';

interface ExpiryBannerProps {
  applications: TLicenseApplication[];
  hasCompletedTraining?: boolean;
  className?: string;
}

interface BannerInfo {
  type: 'warning' | 'urgent' | 'expired';
  className: string;
  applications: Array<{
    application: TLicenseApplication;
    daysUntilExpiry: number;
  }>;
}

export default function LicenseApplicationExpiryBanner({
  applications,
  hasCompletedTraining = false,
  className,
}: ExpiryBannerProps) {
  const t = useTranslations('licenseApplications');

  // Get approved applications that need attention
  const applicationsWithExpiry = React.useMemo(() => {
    // Don't calculate if student has completed training
    if (hasCompletedTraining) return [];
    return applications
      .filter(
        (app) => app.status === ApplicationStatus.APPROVED && app.expiry_date
      )
      .map((app) => ({
        application: app,
        daysUntilExpiry: getDaysUntilExpiry(app.expiry_date) ?? 999,
      }))
      .filter((item) => item.daysUntilExpiry <= 30)
      .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  }, [applications, hasCompletedTraining]);

  // Get expired applications
  const expiredApplications = React.useMemo(() => {
    // Don't calculate if student has completed training
    if (hasCompletedTraining) return [];
    return applications
      .filter(
        (app) =>
          app.status === ApplicationStatus.EXPIRED ||
          (app.status === ApplicationStatus.APPROVED &&
            app.expiry_date &&
            getDaysUntilExpiry(app.expiry_date)! <= 0)
      )
      .map((app) => ({
        application: app,
        daysUntilExpiry: app.expiry_date
          ? getDaysUntilExpiry(app.expiry_date) ?? 0
          : 0,
      }));
  }, [applications, hasCompletedTraining]);

  // Group into banner types
  const banners: BannerInfo[] = [];

  // Expired applications
  if (expiredApplications.length > 0) {
    banners.push({
      type: 'expired',
      className:
        'bg-red-50 dark:bg-red-600/20 border-red-200 text-red-800 dark:text-red-800',
      applications: expiredApplications,
    });
  }

  // Urgent (7 days or less)
  const urgentApps = applicationsWithExpiry.filter(
    (a) => a.daysUntilExpiry > 0 && a.daysUntilExpiry <= 7
  );
  if (urgentApps.length > 0) {
    banners.push({
      type: 'urgent',
      className:
        'bg-orange-50 dark:bg-orange-600/20 border-orange-200 text-orange-800 dark:text-orange-800',
      applications: urgentApps,
    });
  }

  // Warning (8-30 days)
  const warningApps = applicationsWithExpiry.filter(
    (a) => a.daysUntilExpiry > 7 && a.daysUntilExpiry <= 30
  );
  if (warningApps.length > 0) {
    banners.push({
      type: 'warning',
      className:
        'bg-amber-50 dark:bg-amber-600/20 border-amber-200 text-amber-800 dark:text-amber-200',
      applications: warningApps,
    });
  }

  if (banners.length === 0) {
    return null;
  }

  const getIcon = (type: 'warning' | 'urgent' | 'expired') => {
    switch (type) {
      case 'expired':
        return <PiXCircle className="h-5 w-5 flex-shrink-0" />;
      case 'urgent':
        return <PiWarningCircle className="h-5 w-5 flex-shrink-0" />;
      default:
        return <PiWarning className="h-5 w-5 flex-shrink-0" />;
    }
  };

  const getTitle = (type: 'warning' | 'urgent' | 'expired') => {
    switch (type) {
      case 'expired':
        return t('banner.expiredTitle');
      case 'urgent':
        return t('banner.expiryUrgentTitle');
      default:
        return t('banner.expiryWarningTitle');
    }
  };

  const getDescription = (
    type: 'warning' | 'urgent' | 'expired',
    app: TLicenseApplication,
    days: number
  ) => {
    const className = app.class?.name || '';
    switch (type) {
      case 'expired':
        return t('banner.expiredDescription', { className });
      case 'urgent':
        return t('banner.expiryUrgentDescription', {
          className,
          days: Math.abs(days),
        });
      default:
        return t('banner.expiryWarningDescription', { className, days });
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      {banners.map((banner, idx) => (
        <div
          key={`${banner.type}-${idx}`}
          className={cn(
            'flex items-start gap-3 rounded-lg border p-4 dark:bg-gray-30',
            banner.className
          )}
        >
          {getIcon(banner.type)}
          <div className="flex-1">
            <p className="font-semibold">{getTitle(banner.type)}</p>
            {banner.applications.map(({ application, daysUntilExpiry }) => (
              <p key={application.id} className="mt-1 text-sm opacity-90">
                {getDescription(banner.type, application, daysUntilExpiry)}
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
