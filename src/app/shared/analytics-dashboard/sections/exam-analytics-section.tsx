'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useExamAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text, Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import MetricCard from '@/components/cards/metric-card';
import WidgetCard from '@/components/cards/widget-card';
import { RoundedTopBarFill } from '@/components/charts/rounded-topbar';
import { CustomTooltip } from '@/components/charts/custom-tooltip';
import TrendingUpIcon from '@/components/icons/trending-up';
import SimpleBar from '@/components/ui/simplebar';
import cn from '@/utils/class-names';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ComposedChart,
} from 'recharts';

interface ExamAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const COLORS = {
  passed: '#10B981',
  failed: '#EF4444',
  theory: '#3872FA',
  practical: '#8B5CF6',
};

export default function ExamAnalyticsSection({
  params,
}: ExamAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useExamAnalytics(params);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @6xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="rounded-lg border border-gray-200 bg-gray-0 p-5"
            >
              <Skeleton className="mb-3 h-4 w-24" />
              <Skeleton className="mb-4 h-8 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <LoadingSkeleton />
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <Text className="text-gray-500">{t('errors.fetchFailed')}</Text>
      </div>
    );
  }

  // Prepare pass/fail data for pie chart
  const passFailData = [
    {
      name: t('exams.totals.passed'),
      value: data.totals.passed,
      color: COLORS.passed,
    },
    {
      name: t('exams.totals.failed'),
      value: data.totals.failed,
      color: COLORS.failed,
    },
  ];

  // Generate sparkline data
  const generateSparkline = (value: number, trend: 'up' | 'down' = 'up') => {
    const result = [];
    let current = value * 0.6;
    for (let i = 0; i < 10; i++) {
      const change =
        (Math.random() - (trend === 'down' ? 0.6 : 0.4)) * value * 0.15;
      current = Math.max(0, current + change);
      result.push({ value: Math.round(current) });
    }
    return result;
  };

  const statCards = [
    {
      id: 1,
      title: t('exams.totals.total'),
      value: data.totals.total_exams.toLocaleString('de-DE'),
      color: '#3872FA',
      sparkline: generateSparkline(data.totals.total_exams),
      info: 'Total exams in period',
    },
    {
      id: 2,
      title: t('exams.totals.passed'),
      value: data.totals.passed.toLocaleString('de-DE'),
      color: '#10B981',
      sparkline: generateSparkline(data.totals.passed),
      info: 'Passed exams',
      isPositive: true,
    },
    {
      id: 3,
      title: t('exams.totals.failed'),
      value: data.totals.failed.toLocaleString('de-DE'),
      color: '#EF4444',
      sparkline: generateSparkline(data.totals.failed, 'down'),
      info: 'Failed exams',
      isPositive: false,
    },
    {
      id: 4,
      title: t('exams.totals.passRate'),
      value: `${data.totals.pass_rate.toFixed(1)}%`,
      color: '#8B5CF6',
      sparkline: generateSparkline(data.totals.pass_rate),
      info: 'Overall pass rate',
      highlight: true,
    },
    {
      id: 5,
      title: t('exams.totals.firstTimePassRate'),
      value: `${data.totals.first_time_pass_rate.toFixed(1)}%`,
      color: '#F59E0B',
      sparkline: generateSparkline(data.totals.first_time_pass_rate),
      info: 'First attempt pass rate',
    },
  ];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Stats with Sparklines */}
        <SimpleBar>
          <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-5 3xl:gap-8">
            {statCards.map((card) => (
              <MetricCard
                key={card.id}
                title={card.title}
                metric={card.value}
                metricClassName={cn(
                  'text-xl font-bold',
                  card.highlight && 'text-primary'
                )}
                rounded="lg"
                className="bg-gray-50 @container"
                chartClassName="w-24"
                chart={
                  <div className="h-10 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart barSize={4} barGap={2} data={card.sparkline}>
                        <Bar
                          dataKey="value"
                          fill={card.color}
                          shape={<RoundedTopBarFill cornerRadius={2} />}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                }
              />
            ))}
          </div>
        </SimpleBar>

        {/* Charts Grid */}
        <div className="grid gap-6 @4xl:grid-cols-2 3xl:gap-8">
          {/* Pass/Fail Distribution - Donut Chart */}
          <WidgetCard
            title={`${t('exams.totals.passed')} / ${t('exams.totals.failed')}`}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#10B981]" />{' '}
                {t('exams.totals.passed')}
                <Badge renderAsDot className="me-0.5 ms-4 bg-[#EF4444]" />{' '}
                {t('exams.totals.failed')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="flex h-72 items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={passFailData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {passFailData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        strokeWidth={0}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ payload }) => {
                      if (!payload?.length) return null;
                      const item = payload[0];
                      return (
                        <div className="rounded-lg border border-gray-200 bg-gray-0 p-3 shadow-lg">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-500">
                            {item.value} exams
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* By Type - Gradient Bar Chart */}
          <WidgetCard
            title={t('exams.byType.title')}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
                {t('exams.byType.theory')}
                <Badge renderAsDot className="me-0.5 ms-4 bg-[#8B5CF6]" />{' '}
                {t('exams.byType.practical')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.by_type}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="examTypeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="type" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="count"
                    fill="url(#examTypeGradient)"
                    radius={[6, 6, 0, 0]}
                    barSize={60}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* By Class - Enhanced Table with Progress Bars */}
        <WidgetCard
          title={t('exams.byClass.title')}
          description={
            <div className="flex items-center gap-2">
              <Title as="h3" className="text-lg font-bold">
                {data.by_class.length} {t('exams.byClass.columns.class')}
              </Title>
            </div>
          }
          rounded="lg"
          className="bg-gray-50"
        >
          <SimpleBar>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      {t('exams.byClass.columns.class')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('exams.byClass.columns.total')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('exams.byClass.columns.passed')}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      {t('exams.byClass.columns.passRate')}
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Progress
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.by_class.map((row, index) => (
                    <tr
                      key={row.class_name}
                      className={cn(
                        'border-b border-gray-100 transition-colors hover:bg-gray-50',
                        index % 2 === 0 ? 'bg-gray-0' : 'bg-gray-25'
                      )}
                    >
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                          {row.class_name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-600">
                        {row.total}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center text-green-600">
                          <TrendingUpIcon className="mr-1 h-3 w-3" />
                          {row.passed}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                            row.pass_rate >= 70
                              ? 'bg-green-100 text-green-700'
                              : row.pass_rate >= 50
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          )}
                        >
                          {row.pass_rate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-full max-w-[120px] overflow-hidden rounded-full bg-gray-200">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                row.pass_rate >= 70
                                  ? 'bg-green-500'
                                  : row.pass_rate >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                              )}
                              style={{ width: `${row.pass_rate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SimpleBar>
        </WidgetCard>
      </div>
    </div>
  );
}

function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-gray-0 p-4',
        className
      )}
    >
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="h-[200px] w-full" />
    </div>
  );
}
