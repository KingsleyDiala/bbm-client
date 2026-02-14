'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useVehicleAnalytics } from '@/hooks/api/use-analytics';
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
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ComposedChart,
  AreaChart,
  Area,
} from 'recharts';

interface VehicleAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: '#10B981',
  MAINTENANCE: '#F59E0B',
  INACTIVE: '#6B7280',
};

const STATUS_COLOR_CLASSES: Record<string, string> = {
  ACTIVE: 'bg-[#10B981]',
  MAINTENANCE: 'bg-[#F59E0B]',
  INACTIVE: 'bg-[#6B7280]',
};

export default function VehicleAnalyticsSection({
  params,
}: VehicleAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useVehicleAnalytics(params);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2">
          {[1, 2].map((i) => (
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

  const statCards = [
    {
      id: 1,
      title: t('vehicles.totals.total'),
      value: data.totals.total_vehicles.toLocaleString('de-DE'),
      color: '#3872FA',
      sparkline: generateSparkline(data.totals.total_vehicles),
      info: 'Total vehicles in fleet',
    },
    {
      id: 2,
      title: t('vehicles.totals.periodDays'),
      value: `${data.totals.period_days} Tage`,
      color: '#8B5CF6',
      sparkline: generateSparkline(data.totals.period_days),
      info: 'Days in selected period',
    },
  ];

  // Calculate average utilization
  const avgUtilization =
    data.vehicles.length > 0
      ? data.vehicles.reduce((sum, v) => sum + v.utilization_percent, 0) /
        data.vehicles.length
      : 0;

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Stats with Sparklines */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-3 3xl:gap-8">
          {statCards.map((card) => (
            <MetricCard
              key={card.id}
              title={card.title}
              metric={card.value}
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

          {/* Average Utilization Card */}
          <MetricCard
            title="Durchschnittliche Auslastung"
            metric={`${avgUtilization.toFixed(1)}%`}
            metricClassName={cn(
              'text-xl font-bold',
              avgUtilization >= 70
                ? 'text-green'
                : avgUtilization >= 40
                ? 'text-amber-500'
                : 'text-red'
            )}
            rounded="lg"
            className="bg-gray-50 @container"
            chartClassName="w-24"
            chart={
              <div className="h-10 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={generateSparkline(avgUtilization)}
                    margin={{ left: -20 }}
                  >
                    <defs>
                      <linearGradient
                        id="utilizationGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10B981"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10B981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#10B981"
                      strokeWidth={2}
                      fill="url(#utilizationGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            }
          />
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Status - Donut Chart */}
          <WidgetCard
            title={t('vehicles.byStatus.title')}
            description={
              <>
                {data.by_status.map((item, index) => (
                  <span key={item.status} className="inline-flex items-center">
                    <Badge
                      renderAsDot
                      className={cn(
                        'me-0.5',
                        STATUS_COLOR_CLASSES[item.status] || 'bg-[#94A3B8]'
                      )}
                    />{' '}
                    {item.status}
                    {index < data.by_status.length - 1 && (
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
            <div className="flex h-72 items-center justify-center">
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
                    paddingAngle={3}
                    label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {data.by_status.map((entry) => (
                      <Cell
                        key={`cell-${entry.status}`}
                        fill={STATUS_COLORS[entry.status] || '#94A3B8'}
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
                            {item.value} vehicles
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* Utilization by Vehicle - Horizontal Gradient Bar Chart */}
          <WidgetCard
            title={t('vehicles.usage.title')}
            description="Auslastung pro Fahrzeug"
            descriptionClassName="text-gray-500 mt-1.5"
            rounded="lg"
            className="bg-gray-50"
          >
            <div className="h-72 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.vehicles.slice(0, 8)}
                  layout="vertical"
                  margin={{ left: 10 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="utilizationBarGreen"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <linearGradient
                      id="utilizationBarAmber"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#FCD34D" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                    <linearGradient
                      id="utilizationBarRed"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#FCA5A5" />
                      <stop offset="100%" stopColor="#EF4444" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={80}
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
                            {(item.value as number).toFixed(1)}% utilization
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="utilization_percent"
                    radius={[0, 6, 6, 0]}
                    barSize={18}
                  >
                    {data.vehicles.slice(0, 8).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.utilization_percent >= 70
                            ? 'url(#utilizationBarGreen)'
                            : entry.utilization_percent >= 40
                            ? 'url(#utilizationBarAmber)'
                            : 'url(#utilizationBarRed)'
                        }
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Vehicle Usage Table - Enhanced */}
        <WidgetCard
          title={t('vehicles.usage.title')}
          description={
            <div className="flex items-center gap-2">
              <Title as="h3" className="text-lg font-bold">
                {data.vehicles.length} Fahrzeuge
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
                      {t('vehicles.usage.columns.vehicle')}
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      {t('vehicles.usage.columns.licensePlate')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('vehicles.usage.columns.appointments')}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      {t('vehicles.usage.columns.hours')}
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      {t('vehicles.usage.columns.utilization')}
                    </th>
                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Progress
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.vehicles.map((vehicle, index) => (
                    <tr
                      key={vehicle.vehicle_id}
                      className={cn(
                        'border-b border-gray-100 transition-colors hover:bg-gray-50',
                        index % 2 === 0 ? 'bg-gray-0' : 'bg-gray-25'
                      )}
                    >
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                          {vehicle.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-600">
                        {vehicle.license_plate}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-600">
                        {vehicle.total_appointments}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {vehicle.total_hours.toFixed(1)} {t('units.hours')}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                            vehicle.utilization_percent >= 70
                              ? 'bg-green-100 text-green-700'
                              : vehicle.utilization_percent >= 40
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          )}
                        >
                          {vehicle.utilization_percent.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-full max-w-[120px] overflow-hidden rounded-full bg-gray-200">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                vehicle.utilization_percent >= 70
                                  ? 'bg-green-500'
                                  : vehicle.utilization_percent >= 40
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                              )}
                              style={{
                                width: `${Math.min(
                                  vehicle.utilization_percent,
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.vehicles.length === 0 && (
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
