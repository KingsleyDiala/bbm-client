'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useTestCenterAnalytics } from '@/hooks/api/use-analytics';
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
  Line,
  Area,
} from 'recharts';

interface TestCenterSectionProps {
  params: AnalyticsQueryParams;
}

export default function TestCenterSection({ params }: TestCenterSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useTestCenterAnalytics(params);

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

  // Prepare mini chart data
  const miniChartData =
    data.pass_rate_trend?.slice(-7).map((item) => ({
      name: item.month,
      value: item.pass_rate,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('testCenters.totals.totalCenters')}
            metric={data.totals.total_centers.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('testCenters.totals.totalCentersInfo')}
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
            title={t('testCenters.totals.totalExams')}
            metric={data.totals.total_exams.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('testCenters.totals.totalExamsInfo')}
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
            title={t('testCenters.totals.overallPassRate')}
            metric={`${data.totals.overall_pass_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName={cn(
              'text-2xl mt-1',
              data.totals.overall_pass_rate >= 70
                ? 'text-green-600'
                : data.totals.overall_pass_rate >= 50
                ? 'text-amber-600'
                : 'text-red-600'
            )}
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('testCenters.totals.overallPassRateInfo')}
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
            title={t('testCenters.totals.passed')}
            metric={`${data.totals.total_passed} / ${data.totals.total_exams}`}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-green-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('testCenters.totals.passedInfo')}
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

        {/* Passed/Failed Summary */}
        <div className="grid grid-cols-2 gap-5 @xl:grid-cols-4 3xl:gap-8">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <Text className="text-sm text-green-600">
              {t('testCenters.summary.passed')}
            </Text>
            <Text className="text-2xl font-semibold text-green-700">
              {data.totals.total_passed.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <Text className="text-sm text-red-600">
              {t('testCenters.summary.failed')}
            </Text>
            <Text className="text-2xl font-semibold text-red-700">
              {data.totals.total_failed.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <Text className="text-sm text-blue-600">
              {t('testCenters.summary.totalCenters')}
            </Text>
            <Text className="text-2xl font-semibold text-blue-700">
              {data.totals.total_centers}
            </Text>
          </div>
          <div className="rounded-lg bg-amber-50 p-4 text-center">
            <Text className="text-sm text-amber-600">
              {t('testCenters.summary.totalExams')}
            </Text>
            <Text className="text-2xl font-semibold text-amber-700">
              {data.totals.total_exams.toLocaleString('de-DE')}
            </Text>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* Pass Rate by Center */}
          <WidgetCard
            title={t('testCenters.byCenter.title')}
            description={t('testCenters.byCenter.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.test_centers?.slice(0, 8)}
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
                    width={100}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="pass_rate"
                    name={t('testCenters.byCenter.passRate')}
                    barSize={14}
                    radius={4}
                    fill="#10B981"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* By Exam Type */}
          <WidgetCard
            title={t('testCenters.byType.title')}
            description={
              <>
                <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
                {t('testCenters.byType.theory')}
                <Badge renderAsDot className="me-0.5 ms-4 bg-[#10B981]" />{' '}
                {t('testCenters.byType.practical')}
              </>
            }
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.by_type?.slice(0, 10)}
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
                    dataKey="center_name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={100}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="pass_rate"
                    name={t('testCenters.byType.passRate')}
                    barSize={14}
                    radius={4}
                    fill="#3872FA"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Pass Rate Trend - Full Width */}
        <WidgetCard
          title={t('testCenters.trend.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#10B981]" />{' '}
              {t('testCenters.trend.passRate')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#3872FA]" />{' '}
              {t('testCenters.trend.total')}
            </>
          }
          descriptionClassName="text-gray-500 mt-1.5 mb-3"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="h-80 w-full pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.pass_rate_trend}
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
              >
                <defs>
                  <linearGradient
                    id="passRateGradient"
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
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="pass_rate"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#passRateGradient)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="total"
                  stroke="#3872FA"
                  strokeWidth={2}
                  dot={{ fill: '#3872FA', r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </WidgetCard>

        {/* Test Center Details Table */}
        <WidgetCard
          title={t('testCenters.centerTable.title')}
          description={t('testCenters.centerTable.description')}
          descriptionClassName="text-gray-500 mt-1.5"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 font-medium">
                    {t('testCenters.centerTable.name')}
                  </th>
                  <th className="pb-3 font-medium">
                    {t('testCenters.centerTable.city')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('testCenters.centerTable.totalExams')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('testCenters.centerTable.passed')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('testCenters.centerTable.failed')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('testCenters.centerTable.passRate')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.test_centers?.map((center) => (
                  <tr
                    key={center.center_id}
                    className="border-b border-gray-100"
                  >
                    <td className="py-3">{center.name}</td>
                    <td className="py-3 text-gray-500">{center.city}</td>
                    <td className="py-3 text-right">{center.total_exams}</td>
                    <td className="py-3 text-right text-green-600">
                      {center.passed}
                    </td>
                    <td className="py-3 text-right text-red-600">
                      {center.failed}
                    </td>
                    <td className="py-3 text-right">
                      <Badge
                        className={cn(
                          center.pass_rate >= 70
                            ? 'bg-green-100 text-green-700'
                            : center.pass_rate >= 50
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        )}
                      >
                        {center.pass_rate.toFixed(1)}%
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
