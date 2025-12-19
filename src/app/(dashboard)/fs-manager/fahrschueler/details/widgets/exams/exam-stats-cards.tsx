'use client';

import React from 'react';
import { TExamStats } from '@/types/student-exam';
import cn from '@/utils/class-names';
import { PiCheckCircle, PiXCircle, PiClock, PiChartBar } from 'react-icons/pi';
import { useLocale } from 'next-intl';
import { Language } from '@/lib/i18n-constants';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  colorClass: string;
}

function StatCard({ title, value, icon, colorClass }: StatCardProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-gray-30 p-4',
        colorClass
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full',
          colorClass
        )}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-700">{title}</p>
        <p className="text-xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

interface ExamStatsCardsProps {
  stats: TExamStats | undefined;
  isLoading?: boolean;
}

export default function ExamStatsCards({
  stats,
  isLoading,
}: ExamStatsCardsProps) {
  const locale = useLocale() as Language;

  const labels = {
    total: locale === 'de' ? 'Gesamt Prüfungen' : 'Total Exams',
    passed: locale === 'de' ? 'Bestanden' : 'Passed',
    failed: locale === 'de' ? 'Nicht bestanden' : 'Failed',
    passRate: locale === 'de' ? 'Bestehensquote' : 'Pass Rate',
  };

  if (isLoading) {
    return (
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const passRate = stats.passRate !== null ? `${stats.passRate}%` : '—';

  return (
    <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard
        title={labels.total}
        value={stats.total}
        icon={<PiChartBar className="h-5 w-5 text-blue-600" />}
        colorClass="border-blue-200 bg-blue-50 dark:bg-blue-600/10"
      />
      <StatCard
        title={labels.passed}
        value={stats.passed}
        icon={<PiCheckCircle className="h-5 w-5 text-green-600" />}
        colorClass="border-green-200 bg-green-50 dark:bg-green-600/10"
      />
      <StatCard
        title={labels.failed}
        value={stats.failed}
        icon={<PiXCircle className="h-5 w-5 text-red-600" />}
        colorClass="border-red-200 bg-red-50 dark:bg-red-600/10"
      />
      <StatCard
        title={labels.passRate}
        value={passRate}
        icon={<PiClock className="h-5 w-5 text-purple-600" />}
        colorClass="border-purple-200 bg-purple-50 dark:bg-purple-600/10"
      />
    </div>
  );
}
