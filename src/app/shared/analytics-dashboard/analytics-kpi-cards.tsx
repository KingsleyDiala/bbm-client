'use client';

import React, { useMemo } from 'react';
import cn from '@/utils/class-names';
import { Text } from '@/components/ui/text';
import MetricCard from '@/components/cards/metric-card';
import TrendingUpIcon from '@/components/icons/trending-up';
import TrendingDownIcon from '@/components/icons/trending-down';
import SimpleBar from '@/components/ui/simplebar';
import { useTranslations } from 'next-intl';
import type { DashboardKPIs, DashboardComparison } from '@/types/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { PiWarningCircleFill } from 'react-icons/pi';

interface AnalyticsKpiCardsProps {
  kpis?: DashboardKPIs;
  comparison?: DashboardComparison;
  isLoading?: boolean;
  className?: string;
}

// Generate sparkline data based on a target value (creates realistic mini chart)
function generateSparklineData(targetValue: number, points = 20) {
  const data = [];
  const variance = targetValue * 0.3;
  let currentValue = targetValue * 0.7;

  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.4) * variance * 0.3;
    currentValue = Math.max(0, currentValue + change);
    // Trend towards target at the end
    if (i > points * 0.7) {
      currentValue = currentValue + (targetValue - currentValue) * 0.2;
    }
    data.push({ label: String(i + 1), count: Math.round(currentValue) });
  }
  return data;
}

// Color themes for each KPI card
const cardThemes = {
  students: {
    stroke: '#3872FA',
    gradient: ['#F0F1FF', '#3872FA'],
    engagementRate: 75,
  },
  lessons: {
    stroke: '#10B981',
    gradient: ['#D1FAE5', '#10B981'],
    engagementRate: 65,
  },
  exams: {
    stroke: '#F59E0B',
    gradient: ['#FEF3C7', '#F59E0B'],
    engagementRate: 55,
  },
  revenue: {
    stroke: '#8B5CF6',
    gradient: ['#EDE9FE', '#8B5CF6'],
    engagementRate: 80,
  },
};

function getChartColor(engagementRate: number) {
  if (engagementRate >= 70) return '#10B981'; // green
  if (engagementRate >= 40) return '#3872FA'; // blue
  return '#F59E0B'; // amber
}

export default function AnalyticsKpiCards({
  kpis,
  comparison,
  isLoading,
  className,
}: AnalyticsKpiCardsProps) {
  const t = useTranslations('analytics');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Generate chart data for each KPI
  const chartData = useMemo(() => {
    if (!kpis) return {};
    return {
      students: generateSparklineData(kpis.active_students),
      lessons: generateSparklineData(kpis.completed_lessons),
      exams: generateSparklineData(kpis.exam_pass_rate),
      revenue: generateSparklineData(kpis.revenue / 100), // Scale down for chart
    };
  }, [kpis]);

  if (isLoading) {
    return (
      <SimpleBar>
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @6xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-lg border border-gray-200 bg-gray-0 p-5 lg:p-6"
            >
              <Skeleton className="mb-3 h-4 w-24" />
              <Skeleton className="mb-4 h-8 w-32" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-12 w-32" />
              </div>
            </div>
          ))}
        </div>
      </SimpleBar>
    );
  }

  if (!kpis) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-gray-0 p-8">
        <div className="text-center">
          <PiWarningCircleFill className="mx-auto mb-2 h-8 w-8 text-gray-400" />
          <Text className="text-gray-500">{t('empty.description')}</Text>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      id: 1,
      key: 'students' as const,
      title: t('overview.kpis.activeStudents'),
      metric: kpis.active_students.toLocaleString('de-DE'),
      subtitle: `${t('overview.kpis.newStudents')}: ${kpis.new_students_this_period}`,
      change: comparison?.students_change_percent,
      theme: cardThemes.students,
    },
    {
      id: 2,
      key: 'lessons' as const,
      title: t('overview.kpis.completedLessons'),
      metric: kpis.completed_lessons.toLocaleString('de-DE'),
      subtitle: `${t('overview.kpis.completionRate')}: ${formatPercent(kpis.completion_rate)}`,
      change: comparison?.lessons_change_percent,
      theme: cardThemes.lessons,
    },
    {
      id: 3,
      key: 'exams' as const,
      title: t('overview.kpis.examPassRate'),
      metric: formatPercent(kpis.exam_pass_rate),
      subtitle: `${kpis.total_lessons} ${t('lessons.totals.total').toLowerCase()}`,
      change: undefined,
      theme: cardThemes.exams,
    },
    {
      id: 4,
      key: 'revenue' as const,
      title: t('overview.kpis.revenue'),
      metric: formatCurrency(kpis.revenue),
      subtitle: `${t('overview.kpis.outstandingBalance')}: ${formatCurrency(kpis.outstanding_balance)}`,
      change: comparison?.revenue_change_percent,
      theme: cardThemes.revenue,
    },
  ];

  return (
    <SimpleBar>
      <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @6xl:grid-cols-4 3xl:gap-8 4xl:gap-9">
        {kpiCards.map((card) => {
          const data = chartData[card.key] || [];
          const chartColor = getChartColor(card.theme.engagementRate);

          return (
            <MetricCard
              key={card.id}
              title={card.title}
              metric={card.metric}
              metricClassName="3xl:text-[22px]"
              className={cn('w-full max-w-full justify-between', className)}
              chartClassName="w-44"
              chart={
                <div className="ms-auto h-12 w-full 4xl:h-9">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data}
                      margin={{ left: -30 }}
                    >
                      <defs>
                        <linearGradient
                          id={`gradient-${card.key}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={card.theme.gradient[0]}
                            className="[stop-opacity:0.25] dark:[stop-opacity:0.2]"
                          />
                          <stop
                            offset="95%"
                            stopColor={chartColor}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="bump"
                        dataKey="count"
                        stroke={card.theme.stroke}
                        strokeWidth={1.8}
                        fillOpacity={1}
                        fill={`url(#gradient-${card.key})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            >
              <Text className="mt-5 flex items-center leading-none text-gray-500">
                {card.change !== undefined ? (
                  <>
                    <Text
                      as="span"
                      className={cn(
                        'me-2 inline-flex items-center font-medium',
                        card.change >= 0 ? 'text-green' : 'text-red'
                      )}
                    >
                      {card.change >= 0 ? (
                        <TrendingUpIcon className="me-1 h-4 w-4" />
                      ) : (
                        <TrendingDownIcon className="me-1 h-4 w-4" />
                      )}
                      {card.change >= 0 ? '+' : ''}
                      {card.change.toFixed(1)}%
                    </Text>
                    {t('overview.comparison.vsLastPeriod')}
                  </>
                ) : (
                  <span className="text-sm">{card.subtitle}</span>
                )}
              </Text>
            </MetricCard>
          );
        })}
      </div>
    </SimpleBar>
  );
}
