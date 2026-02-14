'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useStudentRetentionAnalytics } from '@/hooks/api/use-analytics';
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

interface StudentRetentionSectionProps {
  params: AnalyticsQueryParams;
}

const COLORS = [
  '#10B981',
  '#3872FA',
  '#EF4444',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
];
const COLOR_CLASSES = [
  'bg-[#10B981]',
  'bg-[#3872FA]',
  'bg-[#EF4444]',
  'bg-[#F59E0B]',
  'bg-[#8B5CF6]',
  'bg-[#EC4899]',
];

export default function StudentRetentionSection({
  params,
}: StudentRetentionSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useStudentRetentionAnalytics(params);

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
    data.enrollment_trend?.slice(-7).map((item) => ({
      name: item.month,
      value: item.enrolled,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('retention.totals.retentionRate')}
            metric={`${data.totals.retention_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-green-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('retention.totals.retentionRateInfo')}
              </Text>
            }
            chart={
              <div className="h-12 w-20 @[16.25rem]:h-16 @[16.25rem]:w-24 @xs:h-20 @xs:w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart barSize={6} barGap={5} data={miniChartData}>
                    <Bar
                      dataKey="value"
                      fill="#10B981"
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
            title={t('retention.totals.completionRate')}
            metric={`${data.totals.completion_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-blue-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('retention.totals.completionRateInfo')}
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

          <MetricCard
            title={t('retention.totals.dropoutRate')}
            metric={`${data.totals.dropout_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-red-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('retention.totals.dropoutRateInfo')}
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
            title={t('retention.totals.avgDaysToCompletion')}
            metric={
              data.totals.avg_days_to_completion !== null
                ? `${Math.round(data.totals.avg_days_to_completion)} ${t(
                    'units.days'
                  )}`
                : '-'
            }
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('retention.totals.avgDaysToCompletionInfo')}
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
        </div>

        {/* Status Overview Cards */}
        <div className="grid grid-cols-2 gap-5 @xl:grid-cols-4 3xl:gap-8">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <Text className="text-sm text-green-600">
              {t('retention.status.active')}
            </Text>
            <Text className="text-2xl font-semibold text-green-700">
              {data.totals.active_students.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <Text className="text-sm text-blue-600">
              {t('retention.status.completed')}
            </Text>
            <Text className="text-2xl font-semibold text-blue-700">
              {data.totals.completed_students.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <Text className="text-sm text-red-600">
              {t('retention.status.dropped')}
            </Text>
            <Text className="text-2xl font-semibold text-red-700">
              {data.totals.dropped_students.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-gray-100 p-4 text-center">
            <Text className="text-sm text-gray-600">
              {t('retention.status.inactive')}
            </Text>
            <Text className="text-2xl font-semibold text-gray-700">
              {data.totals.inactive_students.toLocaleString('de-DE')}
            </Text>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Status Pie Chart */}
          <WidgetCard
            title={t('retention.byStatus.title')}
            description={
              <>
                {data.by_status?.map((status, index) => (
                  <span
                    key={status.status}
                    className="inline-flex items-center"
                  >
                    <Badge
                      renderAsDot
                      className={cn(
                        'me-0.5',
                        COLOR_CLASSES[index % COLOR_CLASSES.length]
                      )}
                    />{' '}
                    {status.status} ({status.percentage.toFixed(1)}%)
                    {index < (data.by_status?.length || 0) - 1 && (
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
                    data={data.by_status}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {data.by_status?.map((_, index) => (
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

          {/* Status Metrics (Avg Days) Bar Chart */}
          <WidgetCard
            title={t('retention.statusMetrics.title')}
            description={t('retention.statusMetrics.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.status_metrics?.filter((m) => m.avg_days !== null)}
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="status"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="avg_days"
                    name={t('retention.statusMetrics.avgDays')}
                    barSize={16}
                    radius={4}
                    fill="#3872FA"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Enrollment Trend - Full Width */}
        <WidgetCard
          title={t('retention.enrollmentTrend.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#10B981]" />{' '}
              {t('retention.enrollmentTrend.enrolled')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#EF4444]" />{' '}
              {t('retention.enrollmentTrend.dropped')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#3872FA]" />{' '}
              {t('retention.enrollmentTrend.netChange')}
            </>
          }
          descriptionClassName="text-gray-500 mt-1.5 mb-3"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="h-80 w-full pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.enrollment_trend}
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
              >
                <defs>
                  <linearGradient
                    id="enrolledGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#10B981"
                      className="[stop-opacity:0.15]"
                    />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="enrolled"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#enrolledGradient)"
                />
                <Line
                  type="monotone"
                  dataKey="dropped"
                  stroke="#EF4444"
                  strokeWidth={2}
                  dot={{ fill: '#EF4444', r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="net_change"
                  stroke="#3872FA"
                  strokeWidth={2}
                  dot={{ fill: '#3872FA', r: 3 }}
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
