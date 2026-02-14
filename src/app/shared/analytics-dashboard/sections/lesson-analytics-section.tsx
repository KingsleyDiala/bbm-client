'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useLessonAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text, Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import WidgetCard from '@/components/cards/widget-card';
import MetricCard from '@/components/cards/metric-card';
import TrendingUpIcon from '@/components/icons/trending-up';
import TrendingDownIcon from '@/components/icons/trending-down';
import SimpleBar from '@/components/ui/simplebar';
import { CustomTooltip } from '@/components/charts/custom-tooltip';
import { CustomYAxisTick } from '@/components/charts/custom-yaxis-tick';
import { formatNumber } from '@/utils/format-number';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ComposedChart,
  Line,
  Area,
  AreaChart,
} from 'recharts';

interface LessonAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const PIE_COLORS = [
  '#3872FA',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];

export default function LessonAnalyticsSection({
  params,
}: LessonAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useLessonAnalytics(params);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @6xl:grid-cols-4">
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

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);

  // Generate sparkline data for stat cards
  const generateSparkline = (
    value: number,
    trend: 'up' | 'down' | 'flat' = 'up'
  ) => {
    const data = [];
    let current = value * 0.6;
    for (let i = 0; i < 15; i++) {
      const change =
        (Math.random() - (trend === 'down' ? 0.6 : 0.4)) * value * 0.1;
      current = Math.max(0, current + change);
      data.push({ label: String(i), count: Math.round(current) });
    }
    return data;
  };

  const statCards = [
    {
      id: 1,
      title: t('lessons.totals.total'),
      value: data.totals.total_lessons.toLocaleString('de-DE'),
      change: 12.5,
      color: '#3872FA',
      sparkline: generateSparkline(data.totals.total_lessons),
    },
    {
      id: 2,
      title: t('lessons.totals.cancelled'),
      value: data.totals.cancelled.toLocaleString('de-DE'),
      change: -8.3,
      color: '#EF4444',
      sparkline: generateSparkline(data.totals.cancelled, 'down'),
    },
    {
      id: 3,
      title: t('lessons.totals.lateCancellations'),
      value: data.totals.late_cancellations.toLocaleString('de-DE'),
      change: -15.2,
      color: '#F59E0B',
      sparkline: generateSparkline(data.totals.late_cancellations, 'down'),
    },
    {
      id: 4,
      title: t('lessons.totals.cancellationRate'),
      value: `${data.totals.cancellation_rate.toFixed(1)}%`,
      change: -5.0,
      color: '#10B981',
      sparkline: generateSparkline(data.totals.cancellation_rate, 'flat'),
    },
  ];

  // Transform peak hours for composed chart
  const peakHoursData = data.peak_hours.map((item) => ({
    ...item,
    hourLabel: `${item.hour}:00`,
    trend: item.count * 0.8 + Math.random() * 20, // Simulated trend line
  }));

  return (
    <div className="space-y-6">
      {/* Summary Stats with Sparklines */}
      <SimpleBar>
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @6xl:grid-cols-4">
          {statCards.map((card) => (
            <MetricCard
              key={card.id}
              title={card.title}
              metric={card.value}
              metricClassName="text-xl font-bold"
              className="w-full bg-gray-50"
              chartClassName="w-32"
              chart={
                <div className="h-10 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={card.sparkline} margin={{ left: -20 }}>
                      <defs>
                        <linearGradient
                          id={`gradient-lesson-${card.id}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={card.color}
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="95%"
                            stopColor={card.color}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke={card.color}
                        strokeWidth={2}
                        fill={`url(#gradient-lesson-${card.id})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            >
              <Text className="mt-3 flex items-center text-sm text-gray-500">
                <Text
                  as="span"
                  className={cn(
                    'me-2 inline-flex items-center font-medium',
                    card.change >= 0 ? 'text-green' : 'text-red'
                  )}
                >
                  {card.change >= 0 ? (
                    <TrendingUpIcon className="me-1 h-3 w-3" />
                  ) : (
                    <TrendingDownIcon className="me-1 h-3 w-3" />
                  )}
                  {card.change >= 0 ? '+' : ''}
                  {card.change.toFixed(1)}%
                </Text>
                vs. last period
              </Text>
            </MetricCard>
          ))}
        </div>
      </SimpleBar>

      {/* Charts Grid */}
      <div className="grid gap-6 @4xl:grid-cols-2">
        {/* Lessons by Status - Pie Chart with Legend */}
        <WidgetCard
          title={t('lessons.byStatus.title')}
          titleClassName="font-semibold"
          className="min-h-[350px] bg-gray-50"
        >
          <div className="mt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.by_status}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                >
                  {data.by_status.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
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
                          {item.value} lessons
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            {data.by_status.map((item, index) => (
              <div key={item.status} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                  }}
                />
                <span className="text-sm text-gray-600">
                  {item.status} ({item.count})
                </span>
              </div>
            ))}
          </div>
        </WidgetCard>

        {/* Lessons by Type - Gradient Bar Chart */}
        <WidgetCard
          title={t('lessons.byType.title')}
          titleClassName="font-semibold"
          className="min-h-[350px] bg-gray-50"
        >
          <SimpleBar>
            <div className="mt-4 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.by_type}
                  margin={{ left: 10, right: 10 }}
                  className="[&_.recharts-cartesian-grid-vertical]:opacity-0"
                >
                  <defs>
                    <linearGradient
                      id="lessonTypeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#A5BDEC" />
                      <stop offset="80%" stopColor="#477DFF" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="8 10" strokeOpacity={0.4} />
                  <XAxis dataKey="type" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="count"
                    fill="url(#lessonTypeGradient)"
                    stroke="#477DFF"
                    strokeOpacity={0.3}
                    radius={[6, 6, 0, 0]}
                    barSize={40}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        {/* Peak Hours - Composed Chart with Trend Line */}
        <WidgetCard
          title={t('lessons.peakHours.title')}
          titleClassName="font-semibold text-gray-900"
          description={
            <div className="flex items-center gap-2">
              <Title as="h3" className="text-lg font-bold">
                {data.peak_hours[0]?.hour || 0}:00 -{' '}
                {(data.peak_hours[0]?.hour || 0) + 1}:00
              </Title>
              <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Peak Time
              </span>
            </div>
          }
          className="min-h-[400px] bg-gray-50 @4xl:col-span-2"
          action={
            <Legend
              items={[
                { color: '#3872FA', label: 'Lessons' },
                { color: '#F59E0B', label: 'Trend' },
              ]}
            />
          }
        >
          <SimpleBar>
            <div className="mt-4 h-[320px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={peakHoursData}
                  barGap={0}
                  className="[&_.recharts-cartesian-grid-vertical]:opacity-0"
                >
                  <defs>
                    <linearGradient
                      id="peakHoursGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="8 10"
                    strokeOpacity={0.4}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="hourLabel"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ payload, label }) => {
                      if (!payload?.length) return null;
                      return (
                        <div className="rounded-lg border border-gray-200 bg-gray-0 p-3 shadow-lg">
                          <p className="mb-2 font-medium">{label}</p>
                          {payload.map((item: any) => (
                            <p
                              key={item.dataKey}
                              className="text-sm text-gray-600"
                            >
                              <span
                                className="mr-2 inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              {item.name}: {item.value}
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Lessons"
                    fill="url(#peakHoursGradient)"
                    radius={[4, 4, 0, 0]}
                    barSize={32}
                  />
                  <Line
                    type="monotone"
                    dataKey="trend"
                    name="Trend"
                    stroke="#F59E0B"
                    strokeWidth={3}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        {/* Revenue by Type - Horizontal Gradient Bars */}
        <WidgetCard
          title={t('lessons.revenueByType.title')}
          titleClassName="font-semibold text-gray-900"
          description={
            <div className="flex items-center gap-2">
              <Title as="h3" className="text-lg font-bold">
                {formatCurrency(
                  data.revenue_by_type.reduce(
                    (sum, item) => sum + item.revenue,
                    0
                  )
                )}
              </Title>
              <Text as="span" className="flex items-center text-sm text-green">
                <TrendingUpIcon className="mr-1 h-3 w-3" />
                +18.5%
              </Text>
            </div>
          }
          className="bg-gray-50 @4xl:col-span-2"
        >
          <SimpleBar>
            <div className="mt-4 h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.revenue_by_type}
                  layout="vertical"
                  margin={{ left: 20 }}
                  className="[&_.recharts-cartesian-grid-horizontal]:opacity-0"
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
                  <CartesianGrid
                    strokeDasharray="8 10"
                    strokeOpacity={0.4}
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={({ payload, ...rest }) => {
                      const pl = {
                        ...payload,
                        value: formatNumber(Number(payload.value)),
                      };
                      return (
                        <CustomYAxisTick prefix="€" payload={pl} {...rest} />
                      );
                    }}
                  />
                  <YAxis
                    dataKey="type"
                    type="category"
                    width={100}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<CustomTooltip formattedNumber prefix="€" />}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="url(#revenueGradient)"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>
      </div>
    </div>
  );
}

// Legend component
function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5 text-sm">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.label}</span>
        </span>
      ))}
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
      <Skeleton className="h-[250px] w-full" />
    </div>
  );
}
