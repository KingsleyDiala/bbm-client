'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useInstructorUtilizationAnalytics } from '@/hooks/api/use-analytics';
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ComposedChart,
} from 'recharts';

interface InstructorUtilizationSectionProps {
  params: AnalyticsQueryParams;
}

export default function InstructorUtilizationSection({
  params,
}: InstructorUtilizationSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useInstructorUtilizationAnalytics(params);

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

  // Calculate averages for metric cards
  const avgUtilization =
    data.instructors?.length > 0
      ? data.instructors.reduce((sum, i) => sum + i.utilization_rate, 0) /
        data.instructors.length
      : 0;

  const totalScheduledHours =
    data.instructors?.reduce((sum, i) => sum + i.scheduled_hours, 0) || 0;
  const totalCompletedHours =
    data.instructors?.reduce((sum, i) => sum + i.completed_hours, 0) || 0;

  // Prepare mini chart data
  const miniChartData =
    data.instructors?.slice(0, 7).map((i) => ({
      name: i.name,
      value: i.utilization_rate,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('utilization.totals.totalInstructors')}
            metric={data.summary.total_instructors.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('utilization.totals.totalInstructorsInfo')}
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
            title={t('utilization.totals.avgUtilization')}
            metric={`${avgUtilization.toFixed(1)}%`}
            rounded="lg"
            metricClassName={cn(
              'text-2xl mt-1',
              avgUtilization >= 70
                ? 'text-green-600'
                : avgUtilization >= 50
                ? 'text-amber-600'
                : 'text-red-600'
            )}
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('utilization.totals.avgUtilizationInfo')}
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
            title={t('utilization.totals.totalScheduledHours')}
            metric={`${totalScheduledHours.toFixed(0)}h`}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('utilization.totals.totalScheduledHoursInfo')}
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
            title={t('utilization.totals.totalCompletedHours')}
            metric={`${totalCompletedHours.toFixed(0)}h`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-green-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('utilization.totals.totalCompletedHoursInfo')}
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
        </div>

        {/* Period Summary */}
        <div className="grid grid-cols-2 gap-5 @xl:grid-cols-4 3xl:gap-8">
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <Text className="text-sm text-blue-600">
              {t('utilization.summary.periodDays')}
            </Text>
            <Text className="text-2xl font-semibold text-blue-700">
              {data.summary.period_days}
            </Text>
          </div>
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <Text className="text-sm text-green-600">
              {t('utilization.summary.workDays')}
            </Text>
            <Text className="text-2xl font-semibold text-green-700">
              {data.summary.work_days}
            </Text>
          </div>
          <div className="rounded-lg bg-amber-50 p-4 text-center">
            <Text className="text-sm text-amber-600">
              {t('utilization.summary.maxHoursPerInstructor')}
            </Text>
            <Text className="text-2xl font-semibold text-amber-700">
              {data.summary.max_hours_per_instructor}h
            </Text>
          </div>
          <div className="rounded-lg bg-purple-50 p-4 text-center">
            <Text className="text-sm text-purple-600">
              {t('utilization.summary.totalInstructors')}
            </Text>
            <Text className="text-2xl font-semibold text-purple-700">
              {data.summary.total_instructors}
            </Text>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* Utilization by Instructor */}
          <WidgetCard
            title={t('utilization.byInstructor.title')}
            description={t('utilization.byInstructor.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.instructors?.slice(0, 10)}
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="utilization_rate"
                    name={t('utilization.byInstructor.utilizationRate')}
                    barSize={14}
                    radius={4}
                    fill="#3872FA"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* Weekly Pattern */}
          <WidgetCard
            title={t('utilization.weeklyPattern.title')}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
                {t('utilization.weeklyPattern.avgHours')}
                <Badge renderAsDot className="me-0.5 ms-4 bg-[#10B981]" />{' '}
                {t('utilization.weeklyPattern.appointments')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.weekly_pattern}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    yAxisId="left"
                    dataKey="avg_hours_per_appointment"
                    name={t('utilization.weeklyPattern.avgHours')}
                    barSize={20}
                    radius={4}
                    fill="#3872FA"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="total_appointments"
                    name={t('utilization.weeklyPattern.appointments')}
                    barSize={20}
                    radius={4}
                    fill="#10B981"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Instructor Details Table */}
        <WidgetCard
          title={t('utilization.instructorTable.title')}
          description={t('utilization.instructorTable.description')}
          descriptionClassName="text-gray-500 mt-1.5"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 font-medium">
                    {t('utilization.instructorTable.name')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('utilization.instructorTable.scheduledHours')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('utilization.instructorTable.completedHours')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('utilization.instructorTable.cancelledHours')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('utilization.instructorTable.blockedDays')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('utilization.instructorTable.utilization')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.instructors?.map((instructor) => (
                  <tr
                    key={instructor.instructor_id}
                    className="border-b border-gray-100"
                  >
                    <td className="py-3">{instructor.name}</td>
                    <td className="py-3 text-right">
                      {instructor.scheduled_hours.toFixed(1)}h
                    </td>
                    <td className="py-3 text-right text-green-600">
                      {instructor.completed_hours.toFixed(1)}h
                    </td>
                    <td className="py-3 text-right text-red-600">
                      {instructor.cancelled_hours.toFixed(1)}h
                    </td>
                    <td className="py-3 text-right">
                      {instructor.blocked_days}
                    </td>
                    <td className="py-3 text-right">
                      <Badge
                        className={cn(
                          instructor.utilization_rate >= 70
                            ? 'bg-green-100 text-green-700'
                            : instructor.utilization_rate >= 50
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        )}
                      >
                        {instructor.utilization_rate.toFixed(1)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
