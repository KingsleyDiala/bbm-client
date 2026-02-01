'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useStudentAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import MetricCard from '@/components/cards/metric-card';
import WidgetCard from '@/components/cards/widget-card';
import { RoundedTopBarFill } from '@/components/charts/rounded-topbar';
import { CustomTooltip } from '@/components/charts/custom-tooltip';
import { CustomYAxisTick } from '@/components/charts/custom-yaxis-tick';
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
  Area,
  Line,
} from 'recharts';

interface StudentAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const COLORS = [
  '#3872FA',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];
const COLOR_CLASSES = [
  'bg-[#3872FA]',
  'bg-[#10B981]',
  'bg-[#F59E0B]',
  'bg-[#EF4444]',
  'bg-[#8B5CF6]',
  'bg-[#EC4899]',
];

export default function StudentAnalyticsSection({
  params,
}: StudentAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useStudentAnalytics(params);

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

  // Prepare chart data for the mini bar chart
  const miniChartData =
    data.enrollment_trend?.slice(-7).map((item) => ({
      name: item.month,
      value: item.count,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards with mini charts */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('students.totals.total')}
            metric={data.totals.total_students.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('students.totals.totalInfo')}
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
            title={t('students.totals.new')}
            metric={data.totals.new_students.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('students.totals.newInfo')}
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
            title={t('students.byStatus.active')}
            metric={
              data.by_status
                ?.find((s) => s.status === 'Aktiv')
                ?.count?.toLocaleString('de-DE') || '0'
            }
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('students.byStatus.activeInfo')}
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
            title={t('students.completionStats.title')}
            metric={`${data.completion_stats?.length || 0}`}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('students.completionStats.info')}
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

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Status Pie Chart */}
          <WidgetCard
            title={t('students.byStatus.title')}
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
                    {status.status}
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

          {/* By Class Bar Chart */}
          <WidgetCard
            title={t('students.byClass.title')}
            description={t('students.byClass.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.by_class}
                  margin={{ left: -2 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="class_name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" barSize={16} radius={4} fill="#3872FA" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Enrollment Trend - Full Width */}
        <WidgetCard
          title={t('students.enrollmentTrend.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
              {t('students.totals.new')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#10B981]" />{' '}
              {t('students.enrollmentTrend.trend')}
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
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500 [&_.recharts-cartesian-axis.yAxis]:-translate-y-3"
              >
                <defs>
                  <linearGradient
                    id="enrollmentGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3872FA"
                      className="[stop-opacity:0.15]"
                    />
                    <stop offset="95%" stopColor="#3872FA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#3872FA"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#enrollmentGradient)"
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981', r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </WidgetCard>

        {/* Completion Stats - Full Width */}
        <WidgetCard
          title={t('students.completionStats.title')}
          description={t('students.completionStats.description')}
          descriptionClassName="text-gray-500 mt-1.5"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="h-72 w-full pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                layout="vertical"
                data={data.completion_stats}
                margin={{ left: 10 }}
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
              >
                <defs>
                  <linearGradient
                    id="completionGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="status"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  width={120}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="count"
                  barSize={20}
                  radius={[0, 4, 4, 0]}
                  fill="url(#completionGradient)"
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
