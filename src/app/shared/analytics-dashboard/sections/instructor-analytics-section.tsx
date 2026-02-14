'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useInstructorAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text, Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import MetricCard from '@/components/cards/metric-card';
import WidgetCard from '@/components/cards/widget-card';
import { RoundedTopBarFill } from '@/components/charts/rounded-topbar';
import SimpleBar from '@/components/ui/simplebar';
import cn from '@/utils/class-names';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ComposedChart,
} from 'recharts';
import { PiStarFill } from 'react-icons/pi';

interface InstructorAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

export default function InstructorAnalyticsSection({
  params,
}: InstructorAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useInstructorAnalytics(params);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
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

  const { instructors } = data;

  // Calculate aggregated metrics
  const totalInstructors = instructors.length;
  const totalLessons = instructors.reduce((sum, i) => sum + i.total_lessons, 0);
  const totalRevenue = instructors.reduce((sum, i) => sum + i.revenue, 0);
  const instructorsWithRatings = instructors.filter(
    (i) => i.avg_rating !== null && i.total_ratings > 0
  );
  const avgRating =
    instructorsWithRatings.length > 0
      ? instructorsWithRatings.reduce(
          (sum, i) => sum + (i.avg_rating || 0),
          0
        ) / instructorsWithRatings.length
      : 0;

  // Generate sparkline data
  const generateSparkline = (value: number) => {
    const result = [];
    let current = value * 0.6;
    for (let i = 0; i < 10; i++) {
      const change = (Math.random() - 0.4) * value * 0.1;
      current = Math.max(0, current + change);
      result.push({ value: Math.round(current) });
    }
    return result;
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const statCards = [
    {
      id: 1,
      title: t('instructors.totals.total'),
      value: totalInstructors.toLocaleString('de-DE'),
      color: '#3872FA',
      sparkline: generateSparkline(totalInstructors),
    },
    {
      id: 2,
      title: t('instructors.totals.totalLessons'),
      value: totalLessons.toLocaleString('de-DE'),
      color: '#10B981',
      sparkline: generateSparkline(totalLessons),
    },
    {
      id: 3,
      title: t('instructors.totals.totalRevenue'),
      value: formatCurrency(totalRevenue),
      color: '#8B5CF6',
      sparkline: generateSparkline(totalRevenue / 1000),
    },
    {
      id: 4,
      title: t('instructors.totals.avgRating'),
      value: avgRating > 0 ? avgRating.toFixed(1) : '-',
      color: '#F59E0B',
      sparkline: generateSparkline(avgRating * 20),
      showStar: true,
    },
  ];

  // Sort instructors by total lessons for charts
  const sortedByLessons = [...instructors]
    .sort((a, b) => b.total_lessons - a.total_lessons)
    .slice(0, 8);
  const sortedByRevenue = [...instructors]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Stats with Sparklines */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8">
          {statCards.map((card) => (
            <MetricCard
              key={card.id}
              title={card.title}
              metric={
                <span className="flex items-center gap-1">
                  {card.value}
                  {card.showStar && avgRating > 0 && (
                    <PiStarFill className="h-5 w-5 text-amber-400" />
                  )}
                </span>
              }
              metricClassName="text-xl font-bold"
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

        {/* Charts Grid */}
        <div className="grid gap-6 @4xl:grid-cols-2 3xl:gap-8">
          {/* Lessons per Instructor - Horizontal Bar Chart */}
          <WidgetCard
            title={t('instructors.charts.lessonsPerInstructor')}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
                {t('instructors.byInstructor.columns.lessons')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={sortedByLessons}
                  layout="vertical"
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="lessonsGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#3872FA" />
                    </linearGradient>
                  </defs>
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    content={({ payload, label }) => {
                      if (!payload?.length) return null;
                      const item = payload[0];
                      return (
                        <div className="rounded-lg border border-gray-200 bg-gray-0 p-3 shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm text-gray-500">
                            {item.value}{' '}
                            {t('instructors.byInstructor.columns.lessons')}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="total_lessons"
                    fill="url(#lessonsGradient)"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* Revenue per Instructor - Horizontal Bar Chart */}
          <WidgetCard
            title={t('instructors.charts.revenuePerInstructor')}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#10B981]" />{' '}
                {t('instructors.byInstructor.columns.revenue')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={sortedByRevenue}
                  layout="vertical"
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatCurrency(v)}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    content={({ payload, label }) => {
                      if (!payload?.length) return null;
                      const item = payload[0];
                      return (
                        <div className="rounded-lg border border-gray-200 bg-gray-0 p-3 shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm text-gray-500">
                            {formatCurrency(item.value as number)}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="url(#revenueGradient)"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Instructor Performance Table */}
        <WidgetCard
          title={t('instructors.byInstructor.title')}
          description={
            <div className="flex items-center gap-2">
              <Title as="h3" className="text-lg font-bold">
                {instructors.length} {t('instructors.totals.total')}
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
                      {t('instructors.byInstructor.columns.name')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('instructors.byInstructor.columns.lessons')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('instructors.byInstructor.columns.completed')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('instructors.byInstructor.columns.revenue')}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      {t('instructors.byInstructor.columns.rating')}
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-700">
                      {t('charts.trend')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {instructors.map((instructor, index) => {
                    const completionRate =
                      instructor.total_lessons > 0
                        ? (instructor.completed_lessons /
                            instructor.total_lessons) *
                          100
                        : 0;
                    return (
                      <tr
                        key={instructor.instructor_id}
                        className={cn(
                          'border-b border-gray-100 transition-colors hover:bg-gray-50',
                          index % 2 === 0 ? 'bg-gray-0' : 'bg-gray-25'
                        )}
                      >
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                            {instructor.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-gray-600">
                          {instructor.total_lessons}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-600">
                          {instructor.completed_lessons}
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-gray-600">
                          {formatCurrency(instructor.revenue)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {instructor.avg_rating !== null &&
                          instructor.total_ratings > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
                              <PiStarFill className="h-4 w-4 text-amber-400" />
                              {instructor.avg_rating.toFixed(1)}
                              <span className="text-xs text-amber-500">
                                ({instructor.total_ratings})
                              </span>
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-full max-w-[120px] overflow-hidden rounded-full bg-gray-200">
                              <div
                                className={cn(
                                  'h-full rounded-full transition-all',
                                  completionRate >= 80
                                    ? 'bg-green-500'
                                    : completionRate >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-red-500'
                                )}
                                style={{
                                  width: `${Math.min(completionRate, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">
                              {completionRate.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {instructors.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        {t('empty.description')}
                      </td>
                    </tr>
                  )}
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
