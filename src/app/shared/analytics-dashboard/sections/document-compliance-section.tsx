'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useDocumentComplianceAnalytics } from '@/hooks/api/use-analytics';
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
} from 'recharts';

interface DocumentComplianceSectionProps {
  params: AnalyticsQueryParams;
}

const COLORS = [
  '#10B981',
  '#F59E0B',
  '#3872FA',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];
const COLOR_CLASSES = [
  'bg-[#10B981]',
  'bg-[#F59E0B]',
  'bg-[#3872FA]',
  'bg-[#EF4444]',
  'bg-[#8B5CF6]',
  'bg-[#EC4899]',
];

export default function DocumentComplianceSection({
  params,
}: DocumentComplianceSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useDocumentComplianceAnalytics(params);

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
    data.by_status?.map((item) => ({
      name: item.status,
      value: item.count,
    })) || [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          <MetricCard
            title={t('compliance.totals.complianceRate')}
            metric={`${data.totals.compliance_rate.toFixed(1)}%`}
            rounded="lg"
            metricClassName={cn(
              'text-2xl mt-1',
              data.totals.compliance_rate >= 80
                ? 'text-green-600'
                : data.totals.compliance_rate >= 60
                ? 'text-amber-600'
                : 'text-red-600'
            )}
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('compliance.totals.complianceRateInfo')}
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
            title={t('compliance.totals.totalDocuments')}
            metric={data.totals.total_documents.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('compliance.totals.totalDocumentsInfo')}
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
            title={t('compliance.totals.verified')}
            metric={data.totals.verified.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName="text-2xl mt-1 text-green-600"
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('compliance.totals.verifiedInfo')}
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
            title={t('compliance.totals.expiringSoon')}
            metric={data.totals.expiring_soon.toLocaleString('de-DE')}
            rounded="lg"
            metricClassName={cn(
              'text-2xl mt-1',
              data.totals.expiring_soon > 0 ? 'text-amber-600' : 'text-gray-600'
            )}
            info={
              <Text className="mt-4 max-w-[150px] text-sm text-gray-500">
                {t('compliance.totals.expiringSoonInfo')}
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
        <div className="grid grid-cols-2 gap-5 @xl:grid-cols-5 3xl:gap-8">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <Text className="text-sm text-green-600">
              {t('compliance.status.verified')}
            </Text>
            <Text className="text-2xl font-semibold text-green-700">
              {data.totals.verified.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-amber-50 p-4 text-center">
            <Text className="text-sm text-amber-600">
              {t('compliance.status.pendingSubmission')}
            </Text>
            <Text className="text-2xl font-semibold text-amber-700">
              {data.totals.pending_submission.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <Text className="text-sm text-blue-600">
              {t('compliance.status.pendingReview')}
            </Text>
            <Text className="text-2xl font-semibold text-blue-700">
              {data.totals.pending_review.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <Text className="text-sm text-red-600">
              {t('compliance.status.rejected')}
            </Text>
            <Text className="text-2xl font-semibold text-red-700">
              {data.totals.rejected.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-orange-50 p-4 text-center">
            <Text className="text-sm text-orange-600">
              {t('compliance.status.expiringSoon')}
            </Text>
            <Text className="text-2xl font-semibold text-orange-700">
              {data.totals.expiring_soon.toLocaleString('de-DE')}
            </Text>
          </div>
        </div>

        {/* Student Compliance Summary */}
        <div className="grid grid-cols-2 gap-5 @xl:grid-cols-2 3xl:gap-8">
          <div className="rounded-lg bg-gray-50 p-4">
            <Text className="text-sm text-gray-600">
              {t('compliance.students.totalActive')}
            </Text>
            <Text className="text-3xl font-semibold text-gray-900">
              {data.totals.total_active_students.toLocaleString('de-DE')}
            </Text>
          </div>
          <div className="rounded-lg bg-green-50 p-4">
            <Text className="text-sm text-green-600">
              {t('compliance.students.fullyCompliant')}
            </Text>
            <Text className="text-3xl font-semibold text-green-700">
              {data.totals.students_fully_compliant.toLocaleString('de-DE')}
            </Text>
            <Text className="mt-1 text-xs text-green-600">
              (
              {data.totals.total_active_students > 0
                ? (
                    (data.totals.students_fully_compliant /
                      data.totals.total_active_students) *
                    100
                  ).toFixed(1)
                : 0}
              %)
            </Text>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Status Pie Chart */}
          <WidgetCard
            title={t('compliance.byStatus.title')}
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

          {/* By Document Type Bar Chart */}
          <WidgetCard
            title={t('compliance.byType.title')}
            description={t('compliance.byType.description')}
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  layout="vertical"
                  data={data.by_type?.slice(0, 8)}
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="document_type"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    width={120}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="count"
                    name={t('compliance.byType.count')}
                    barSize={14}
                    radius={4}
                    fill="#3872FA"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Student Compliance Table */}
        <WidgetCard
          title={t('compliance.studentTable.title')}
          description={t('compliance.studentTable.description')}
          descriptionClassName="text-gray-500 mt-1.5"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 font-medium">
                    {t('compliance.studentTable.name')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('compliance.studentTable.totalDocuments')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('compliance.studentTable.verified')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('compliance.studentTable.pending')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('compliance.studentTable.rejected')}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t('compliance.studentTable.status')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.student_compliance?.slice(0, 15).map((student) => (
                  <tr
                    key={student.student_id}
                    className="border-b border-gray-100"
                  >
                    <td className="py-3">{student.name}</td>
                    <td className="py-3 text-right">
                      {student.total_documents}
                    </td>
                    <td className="py-3 text-right text-green-600">
                      {student.verified}
                    </td>
                    <td className="py-3 text-right text-amber-600">
                      {student.pending}
                    </td>
                    <td className="py-3 text-right text-red-600">
                      {student.rejected}
                    </td>
                    <td className="py-3 text-right">
                      <Badge
                        className={cn(
                          student.is_compliant
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        )}
                      >
                        {student.is_compliant
                          ? t('compliance.studentTable.compliant')
                          : t('compliance.studentTable.notCompliant')}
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
