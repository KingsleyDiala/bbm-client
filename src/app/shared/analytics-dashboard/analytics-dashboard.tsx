'use client';

import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from 'react';
import { useTranslations } from 'next-intl';
import {
  useAnalyticsOverview,
  useAnalyticsParams,
} from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import AnalyticsDateRangePicker from './analytics-date-range-picker';
import AnalyticsKpiCards from './analytics-kpi-cards';
import { Tabs, TabList, TabPanels, TabPanel, Tab } from '@/components/ui/tabs';
import cn from '@/utils/class-names';
import {
  PiStudentFill,
  PiCarFill,
  PiExamFill,
  PiMoneyFill,
  PiTruckFill,
  PiUsersFill,
  PiCalendarCheckFill,
  PiXCircleFill,
  PiChartLineUpFill,
  PiClockFill,
  PiBuildingsFill,
  PiFileTextFill,
  PiCaretLeftBold,
  PiCaretRightBold,
} from 'react-icons/pi';

// Lazy load chart components
import StudentAnalyticsSection from './sections/student-analytics-section';
import LessonAnalyticsSection from './sections/lesson-analytics-section';
import ExamAnalyticsSection from './sections/exam-analytics-section';
import FinancialAnalyticsSection from './sections/financial-analytics-section';
import VehicleAnalyticsSection from './sections/vehicle-analytics-section';
import InstructorAnalyticsSection from './sections/instructor-analytics-section';
// Phase 2+ Analytics Sections
import BookingConversionSection from './sections/booking-conversion-section';
import CancellationAnalyticsSection from './sections/cancellation-analytics-section';
import StudentRetentionSection from './sections/student-retention-section';
import InstructorUtilizationSection from './sections/instructor-utilization-section';
import TestCenterSection from './sections/test-center-section';
import DocumentComplianceSection from './sections/document-compliance-section';

interface AnalyticsDashboardProps {
  branches?: Array<{ id: string; name: string }>;
  className?: string;
}

export default function AnalyticsDashboard({
  branches,
  className,
}: AnalyticsDashboardProps) {
  const t = useTranslations('analytics');

  // Initialize with default params (last 30 days)
  const defaultParams = useAnalyticsParams();
  const [queryParams, setQueryParams] =
    useState<AnalyticsQueryParams>(defaultParams);

  // Fetch overview data
  const { data: overviewData, isLoading: isOverviewLoading } =
    useAnalyticsOverview(queryParams);

  // Tab scroll state
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Check scroll state
  const checkScrollState = useCallback(() => {
    const container = tabsContainerRef.current;
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0);
      setCanScrollRight(
        container.scrollLeft < container.scrollWidth - container.clientWidth - 1
      );
    }
  }, []);

  useEffect(() => {
    checkScrollState();
    const container = tabsContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollState);
      window.addEventListener('resize', checkScrollState);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', checkScrollState);
      }
      window.removeEventListener('resize', checkScrollState);
    };
  }, [checkScrollState]);

  const scrollTabs = (direction: 'left' | 'right') => {
    const container = tabsContainerRef.current;
    if (container) {
      const scrollAmount = 200;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const tabs = useMemo(
    () => [
      {
        id: 'students',
        label: t('students.title'),
        icon: <PiStudentFill className="h-4 w-4" />,
      },
      {
        id: 'lessons',
        label: t('lessons.title'),
        icon: <PiCarFill className="h-4 w-4" />,
      },
      {
        id: 'instructors',
        label: t('instructors.title'),
        icon: <PiUsersFill className="h-4 w-4" />,
      },
      {
        id: 'exams',
        label: t('exams.title'),
        icon: <PiExamFill className="h-4 w-4" />,
      },
      {
        id: 'financial',
        label: t('financial.title'),
        icon: <PiMoneyFill className="h-4 w-4" />,
      },
      {
        id: 'vehicles',
        label: t('vehicles.title'),
        icon: <PiTruckFill className="h-4 w-4" />,
      },
      // Phase 2+ Analytics Tabs
      {
        id: 'bookingConversion',
        label: t('bookingConversion.title'),
        icon: <PiCalendarCheckFill className="h-4 w-4" />,
      },
      {
        id: 'cancellations',
        label: t('cancellations.title'),
        icon: <PiXCircleFill className="h-4 w-4" />,
      },
      {
        id: 'retention',
        label: t('retention.title'),
        icon: <PiChartLineUpFill className="h-4 w-4" />,
      },
      {
        id: 'utilization',
        label: t('utilization.title'),
        icon: <PiClockFill className="h-4 w-4" />,
      },
      {
        id: 'testCenters',
        label: t('testCenters.title'),
        icon: <PiBuildingsFill className="h-4 w-4" />,
      },
      {
        id: 'compliance',
        label: t('compliance.title'),
        icon: <PiFileTextFill className="h-4 w-4" />,
      },
    ],
    [t]
  );

  return (
    <div className={cn('space-y-6', className)}>
      {/* KPI Cards */}
      <AnalyticsKpiCards
        kpis={overviewData?.kpis}
        comparison={overviewData?.comparison}
        isLoading={isOverviewLoading}
      />

      {/* Date Range Picker */}
      <AnalyticsDateRangePicker
        value={queryParams}
        onChange={setQueryParams}
        branches={branches}
      />

      {/* Detailed Analytics Tabs */}
      <div className="rounded-lg border border-gray-200 bg-gray-30">
        <Tabs>
          {/* Tab Navigation with Scroll */}
          <div className="relative border-b border-gray-200">
            {/* Left scroll button with gradient shadow */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollTabs('left')}
                className="absolute left-0 top-0 z-10 flex h-full w-12 items-center justify-center bg-gradient-to-r from-gray-0 via-gray-0 to-transparent"
                aria-label="Scroll left"
              >
                <PiCaretLeftBold className="h-4 w-4 text-gray-600" />
              </button>
            )}

            {/* Tabs container */}
            <TabList
              ref={tabsContainerRef}
              className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide"
            >
              {tabs.map((tab) => (
                <Tab
                  key={tab.id}
                  className={({ selected }) =>
                    cn(
                      'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium outline-none transition-all duration-150',
                      selected
                        ? 'bg-primary text-gray-0 shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100'
                    )
                  }
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </Tab>
              ))}
            </TabList>

            {/* Right scroll button with gradient shadow */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollTabs('right')}
                className="absolute right-0 top-0 z-10 flex h-full w-12 items-center justify-center bg-gradient-to-l from-gray-0 via-gray-0 to-transparent"
                aria-label="Scroll right"
              >
                <PiCaretRightBold className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          <TabPanels className="p-4">
            <TabPanel>
              <StudentAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <LessonAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <InstructorAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <ExamAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <FinancialAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <VehicleAnalyticsSection params={queryParams} />
            </TabPanel>

            {/* Phase 2+ Analytics Panels */}
            <TabPanel>
              <BookingConversionSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <CancellationAnalyticsSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <StudentRetentionSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <InstructorUtilizationSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <TestCenterSection params={queryParams} />
            </TabPanel>

            <TabPanel>
              <DocumentComplianceSection params={queryParams} />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </div>
  );
}
