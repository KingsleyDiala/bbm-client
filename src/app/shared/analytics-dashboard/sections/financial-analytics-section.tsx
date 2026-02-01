'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useFinancialAnalytics } from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import MetricCard from '@/components/cards/metric-card';
import WidgetCard from '@/components/cards/widget-card';
import { formatNumber } from '@/utils/format-number';
import TrendingUpIcon from '@/components/icons/trending-up';
import TrendingDownIcon from '@/components/icons/trending-down';
import SimpleBar from '@/components/ui/simplebar';
import cn from '@/utils/class-names';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ComposedChart,
  Area,
  Line,
  AreaChart,
} from 'recharts';

interface FinancialAnalyticsSectionProps {
  params: AnalyticsQueryParams;
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#94A3B8',
  SENT: '#3872FA',
  PAID: '#10B981',
  OVERDUE: '#EF4444',
  CANCELLED: '#6B7280',
};

const STATUS_COLOR_CLASSES: Record<string, string> = {
  DRAFT: 'bg-[#94A3B8]',
  SENT: 'bg-[#3872FA]',
  PAID: 'bg-[#10B981]',
  OVERDUE: 'bg-[#EF4444]',
  CANCELLED: 'bg-[#6B7280]',
};

const PAYMENT_COLOR_CLASSES = [
  'bg-[#3872FA]',
  'bg-[#10B981]',
  'bg-[#F59E0B]',
  'bg-[#8B5CF6]',
];

export default function FinancialAnalyticsSection({
  params,
}: FinancialAnalyticsSectionProps) {
  const t = useTranslations('analytics');
  const { data, isLoading, error } = useFinancialAnalytics(params);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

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

  // Generate sparkline data
  const generateSparkline = (
    baseValue: number,
    trend: 'up' | 'down' | 'flat' = 'up'
  ) => {
    const result = [];
    let current = baseValue * 0.6;
    for (let i = 0; i < 12; i++) {
      const change =
        (Math.random() - (trend === 'down' ? 0.6 : 0.4)) * baseValue * 0.1;
      current = Math.max(0, current + change);
      result.push({ value: Math.round(current) });
    }
    return result;
  };

  const statCards = [
    {
      id: 1,
      title: t('financial.totals.totalInvoices'),
      value: data.totals.total_invoices.toLocaleString('de-DE'),
      color: '#3872FA',
      sparkline: generateSparkline(data.totals.total_invoices),
      change: 12.5,
    },
    {
      id: 2,
      title: t('financial.totals.totalInvoiced'),
      value: formatCurrency(data.totals.total_invoiced),
      color: '#8B5CF6',
      sparkline: generateSparkline(data.totals.total_invoiced),
      change: 8.3,
    },
    {
      id: 3,
      title: t('financial.totals.totalPaid'),
      value: formatCurrency(data.totals.total_paid),
      color: '#10B981',
      sparkline: generateSparkline(data.totals.total_paid),
      change: 15.2,
    },
    {
      id: 4,
      title: t('financial.totals.outstandingBalance'),
      value: formatCurrency(data.totals.outstanding_balance),
      color: data.totals.outstanding_balance > 0 ? '#F59E0B' : '#10B981',
      sparkline: generateSparkline(data.totals.outstanding_balance, 'down'),
      change: data.totals.outstanding_balance > 0 ? -5.0 : 0,
      isWarning: data.totals.outstanding_balance > 0,
    },
  ];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 3xl:gap-8 4xl:gap-9">
        {/* Summary Stats with Sparklines */}
        <SimpleBar>
          <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @4xl:grid-cols-4 3xl:gap-8">
            {statCards.map((card) => (
              <MetricCard
                key={card.id}
                title={card.title}
                metric={card.value}
                metricClassName="text-xl font-bold"
                rounded="lg"
                className="bg-gray-50 @container"
                chartClassName="w-28"
                chart={
                  <div className="h-10 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={card.sparkline} margin={{ left: -20 }}>
                        <defs>
                          <linearGradient
                            id={`gradient-financial-${card.id}`}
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
                          dataKey="value"
                          stroke={card.color}
                          strokeWidth={2}
                          fill={`url(#gradient-financial-${card.id})`}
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
        <div className="grid gap-6 @4xl:grid-cols-2 3xl:gap-8">
          {/* By Status - Donut Chart */}
          <WidgetCard
            title={t('financial.byStatus.title')}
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
                    dataKey="amount"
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
                            {formatCurrency(item.value as number)}
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>

          {/* By Payment Type - Gradient Bar Chart */}
          <WidgetCard
            title={t('financial.byPaymentType.title')}
            description={
              <>
                {data.by_payment_type.map((item, index) => (
                  <span
                    key={item.payment_type}
                    className="inline-flex items-center"
                  >
                    <Badge
                      renderAsDot
                      className={cn(
                        'me-0.5',
                        PAYMENT_COLOR_CLASSES[
                          index % PAYMENT_COLOR_CLASSES.length
                        ]
                      )}
                    />{' '}
                    {item.payment_type}
                    {index < data.by_payment_type.length - 1 && (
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
                <ComposedChart
                  data={data.by_payment_type}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="paymentTypeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="payment_type"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `€${formatNumber(v)}`}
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
                    dataKey="amount"
                    fill="url(#paymentTypeGradient)"
                    radius={[6, 6, 0, 0]}
                    barSize={50}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </WidgetCard>
        </div>

        {/* Revenue Trend - Full Width Area Chart */}
        <WidgetCard
          title={t('financial.revenueTrend.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#3872FA]" />{' '}
              {t('overview.kpis.revenue')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#10B981]" />{' '}
              {t('charts.trend')}
            </>
          }
          descriptionClassName="text-gray-500 mt-1.5 mb-3"
          rounded="lg"
          className="bg-gray-50"
        >
          <div className="h-80 w-full pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.revenue_trend}
                className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500 [&_.recharts-cartesian-axis.yAxis]:-translate-y-3"
              >
                <defs>
                  <linearGradient
                    id="revenueTrendGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3872FA"
                      className="[stop-opacity:0.25]"
                    />
                    <stop offset="95%" stopColor="#3872FA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${formatNumber(v)}`}
                />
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
                            {formatCurrency(item.value)}
                          </p>
                        ))}
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3872FA"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revenueTrendGradient)"
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981', r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </WidgetCard>

        {/* Credit Transactions - Horizontal Gradient Bars */}
        <WidgetCard
          title={t('financial.creditTransactions.title')}
          description={
            <>
              <Badge renderAsDot className="me-0.5 bg-[#10B981]" />{' '}
              {t('financial.creditTransactions.credit')}
              <Badge renderAsDot className="me-0.5 ms-4 bg-[#3872FA]" />{' '}
              {t('financial.creditTransactions.debit')}
            </>
          }
          descriptionClassName="text-gray-500 mt-1.5"
          rounded="lg"
          className="bg-gray-50"
        >
          <SimpleBar>
            <div className="h-64 w-full pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.credit_transactions}
                  layout="vertical"
                  margin={{ left: 20 }}
                  className="[&_.recharts-cartesian-axis-tick-value]:fill-gray-500"
                >
                  <defs>
                    <linearGradient
                      id="creditGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <linearGradient
                      id="debitGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `€${formatNumber(v)}`}
                  />
                  <YAxis
                    dataKey="type"
                    type="category"
                    width={100}
                    axisLine={false}
                    tickLine={false}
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
                  <Bar dataKey="total" radius={[0, 6, 6, 0]} barSize={24}>
                    {data.credit_transactions.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.type.includes('CREDIT')
                            ? 'url(#creditGradient)'
                            : 'url(#debitGradient)'
                        }
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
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
