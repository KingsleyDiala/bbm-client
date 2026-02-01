'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useCancellationAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import MetricCard from '@/components/cards/metric-card';
import WidgetCard from '@/components/cards/widget-card';
import { RoundedTopBarFill } from '@/components/charts/rounded-topbar';
import { CustomTooltip } from '@/components/charts/custom-tooltip';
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
  Line,
  Area,
} from 'recharts';

interface CancellationAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const COLORS = [
  '#EF4444',
  '#F59E0B',
  '#3872FA',
  '#8B5CF6',
  '#10B981',
  '#EC4899',
];
const COLOR_CLASSES = [
  'bg-[#EF4444]',
  'bg-[#F59E0B]',
  'bg-[#3872FA]',
  'bg-[#8B5CF6]',
  'bg-[#10B981]',
  'bg-[#EC4899]',
];

export default function CancellationAnalyticsSection({
  params,
}: CancellationAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useCancellationAnalytics(params);

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <LoadingSkeleton />
        <LoadingSkeleton />
        <LoadingSkeleton className="md:col-span-2" />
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

  // Prepare mini chart data from trend
  const miniChartData =
    data.cancellation_trend?.slice(-7).map((item) => ({
      name: item.period,
      value: item.total,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('cancellations.totals.totalCancelled')}
            metric={data.totals.total_cancelled.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('cancellations.totals.totalCancelledInfo')}
              </Text>
            }
            chart={
              <div className="h-12 w-20 @[16.25rem]:h-16 @[16.25rem]:w-24 @xs:h-20 @xs:w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart barSize={6} barGap={5} data={miniChartData}>
                    <Bar
                      dataKey="value"
                      fill="#EF4444"
                      shape={<RoundedTopBarFill cornerRadius={2} />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            }
            chartClassName="flex flex-col w-auto h-auto text-center"
            className="bg-gray-50 @container @7xl:text-[15px] [&>div]:items-end"
          />

          <MetricCard
            title={t('cancellations.totals.cancellationRate')}
            metric={`${data.totals.cancellation_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-red-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('cancellations.totals.cancellationRateInfo')}
              </Text>
            }
            chart={
              <div className="h-12 w-20 @[16.25rem]:h-16 @[16.25rem]:w-24 @xs:h-20 @xs:w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart barSize={6} barGap={5} data={miniChartData}>
                    <Bar
                      dataKey="value"
                      fill="#F59E0B"
                      shape={<RoundedTopBarFill cornerRadius={2} />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            }
            chartClassName="flex flex-col w-auto h-auto text-center"
            className="bg-gray-50 @container @7xl:text-[15px] [&>div]:items-end"
          />

          <MetricCard
            title={t('cancellations.totals.lateCancellations')}
            metric={data.totals.late_cancellations.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-amber-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('cancellations.totals.lateCancellationsInfo')}
              </Text>
            }
            chart={
              <div className="h-12 w-20 @[16.25rem]:h-16 @[16.25rem]:w-24 @xs:h-20 @xs:w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart barSize={6} barGap={5} data={miniChartData}>
                    <Bar
                      dataKey="value"
                      fill="#8B5CF6"
                      shape={<RoundedTopBarFill cornerRadius={2} />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            }
            chartClassName="flex flex-col w-auto h-auto text-center"
            className="bg-gray-50 @container @7xl:text-[15px] [&>div]:items-end"
          />

          <MetricCard
            title={t('cancellations.totals.lateCancellationRate')}
            metric={`${data.totals.late_cancellation_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('cancellations.totals.lateCancellationRateInfo')}
              </Text>
            }
            chart={
              <div className="h-12 w-20 @[16.25rem]:h-16 @[16.25rem]:w-24 @xs:h-20 @xs:w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart barSize={6} barGap={5} data={miniChartData}>
                    <Bar
                      dataKey="value"
                      fill="#3872FA"
                      shape={<RoundedTopBarFill cornerRadius={2} />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            }
            chartClassName="flex flex-col w-auto h-auto text-center"
            className="bg-gray-50 @container @7xl:text-[15px] [&>div]:items-end"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Reason Pie Chart */}
          <WidgetCard
            title={t('cancellations.byReason.title')}
            description={
              <>
                {data.by_reason?.slice(0, 4).map((reason, index) => (
                  <span
                    key={reason.reason}
                    className="inline-flex items-center"
                  >
                    <Badge
                      renderAsDot
                      className={cn(
                        'me-0.5',
                        COLOR_CLASSES[index % COLOR_CLASSES.length]
                      )}
                    />{' '}
                    {reason.reason || t('cancellations.byReason.unknown')}
                    {index < Math.min(data.by_reason?.length || 0, 4) - 1 && (
                      <span className="mx-2">|</span>
                    )}
                  </span>
                ))}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.by_reason}
                    dataKey="count"
                    nameKey="reason"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    label={({ name, percent }) =>
                      `${name || 'N/A'} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {data.by_reason?.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        strokeWidth={0}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* By Instructor Bar Chart */}
          <WidgetCard
            title={t('cancellations.byInstructor.title')}
            description={t('cancellations.byInstructor.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.by_instructor?.slice(0, 8)}
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="total_cancellations"
                    name={t('cancellations.totals.totalCancelled')}
                    barSize={10}
                    radius={4}
                    fill="#EF4444"
                  />
                  <Bar
                    dataKey="late_cancellations"
                    name={t('cancellations.totals.lateCancellations')}
                    barSize={10}
                    radius={4}
                    fill="#F59E0B"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Cancellation Trend - Full Width */}
        <WidgetCard
          title={t('cancellations.trend.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#EF4444]" />{' '}
              {t('cancellations.trend.total')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#F59E0B]" />{' '}
              {t('cancellations.trend.late')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#3872FA]" />{' '}
              {t('cancellations.trend.byStudent')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#8B5CF6]" />{' '}
              {t('cancellations.trend.byInstructor')}
            </>
          }
          descriptionClassName="text-gray-500 mt-1.5 mb-3"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="h-80 w-full pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.cancellation_trend}
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
              >
                <defs>
                  <linearGradient
                    id="cancellationGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#EF4444"
                      className="[stop-opacity:0.15]"
                    />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#cancellationGradient)"
                />
                <Line
                  type="monotone"
                  dataKey="late"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={{ fill: '#F59E0B', r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="by_student"
                  stroke="#3872FA"
                  strokeWidth={2}
                  dot={{ fill: '#3872FA', r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="by_instructor"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ fill: '#8B5CF6', r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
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
