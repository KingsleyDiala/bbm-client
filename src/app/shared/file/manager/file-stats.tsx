'use client';

import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import DocIcon from '@/components/icons/doc-solid';
import ImageIcon from '@/components/icons/image-solid';
import DriveIcon from '@/components/icons/drive-solid';
import { useScrollableSlider } from '@/hooks/use-scrollable-slider';
import { PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi';
import MetricCard from '@/components/cards/metric-card';
import CircleProgressBar from '@/components/charts/circle-progressbar';
import { useQuery } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { uploadApi } from '@/data/api/upload-api';
import toast from 'react-hot-toast';
import React from 'react';
import { AiFillFileZip } from 'react-icons/ai';
import { formatFileSize } from '@/utils/file-size';
import { Skeleton } from '@heroui/react';

type FileStatsType = {
  className?: string;
};

// @md:grid-cols-2 @2xl:grid-cols-3 @3xl:grid-cols-4 @7xl:grid-cols-5
export default function FileStats({ className }: FileStatsType) {
  const {
    sliderEl,
    sliderPrevBtn,
    sliderNextBtn,
    scrollToTheRight,
    scrollToTheLeft,
  } = useScrollableSlider();

  const fileStatsQuery = useQuery(QUERY_KEYS.FILES_ANALYTICS, {
    queryFn: () => uploadApi.getAnalytics(),
    onError: () => toast.error('Fehler beim Laden der statistics.'),
    select: (data) => data.data,
  });

  const statsData = React.useMemo(() => {
    if (!fileStatsQuery.data) return [];
    const { totalStorage, storageByType, countByType, s3ObjectCount } =
      fileStatsQuery.data;

    // Map MIME types to display info
    const typeMap = {
      'image/svg+xml': {
        title: 'SVG-Bilder',
        icon: <ImageIcon className="h-10 w-10" />,
        fill: '#f3962d',
      },
      'application/pdf': {
        title: 'PDF-Dokumente',
        icon: <DocIcon className="h-10 w-10" />,
        fill: '#6d98ff',
      },
      'application/zip': {
        title: 'ZIP-Archiv',
        icon: <AiFillFileZip className="h-10 w-10" />,
        fill: '#4c5c75',
      },
      'image/jpeg': {
        title: 'JPEG-Bilder',
        icon: <ImageIcon className="h-10 w-10" />,
        fill: '#f3962d',
      },
      'image/webp': {
        title: 'WebP-Bilder',
        icon: <ImageIcon className="h-10 w-10" />,
        fill: '#f3962d',
      },
    };

    // Build stats array
    const statsArr = Object.keys(storageByType).map((type, idx) => {
      const info = typeMap[type as keyof typeof typeMap] || {
        title: type,
        icon: <DriveIcon className="h-10 w-10" />,
        fill: '#4c5c75',
      };
      return {
        id: idx + 1,
        title: info.title,
        metric: formatFileSize(storageByType[type]),
        icon: info.icon,
        fill: info.fill,
        percentage: Math.round((storageByType[type] / totalStorage) * 100),
        count: countByType[type],
      };
    });

    // Add total storage as first card
    statsArr.unshift({
      id: 0,
      title: 'Gesamte Dateigröße',
      metric: formatFileSize(totalStorage),
      icon: <DriveIcon className="h-12 w-10" />,
      fill: '#4c5c75',
      percentage: 100,
      count: s3ObjectCount,
    });
    return statsArr;
  }, [fileStatsQuery.data]);

  return (
    <div
      className={cn(
        'relative flex w-auto items-center overflow-hidden',
        className
      )}
    >
      <Button
        title="Prev"
        variant="text"
        ref={sliderPrevBtn}
        onClick={() => scrollToTheLeft()}
        className="!absolute left-0 top-0 z-10 !h-full w-8 !justify-start rounded-none bg-gradient-to-r from-white via-white to-transparent px-0  text-gray-500 hover:text-black dark:from-gray-50/80 dark:via-gray-50/80 3xl:hidden"
      >
        <PiCaretLeftBold className="h-5 w-5" />
      </Button>
      <div className="w-full overflow-hidden">
        <div
          ref={sliderEl}
          className="custom-scrollbar-x grid grid-flow-col gap-5 overflow-x-auto scroll-smooth"
        >
          {(statsData ?? [1, 2, 3, 4, 5]).map((stat: any) => {
            return (
              <Skeleton
                className="min-w-[330px] max-w-full flex-row-reverse rounded-md"
                key={stat.id}
                isLoaded={!fileStatsQuery.isLoading || fileStatsQuery.isError}
              >
                <MetricCard
                  title=""
                  metric=""
                  className="min-w-[322px] max-w-full flex-row-reverse"
                >
                  <div className="flex items-center justify-start gap-5">
                    <div className="w-14">
                      <CircleProgressBar
                        percentage={stat.percentage}
                        size={80}
                        stroke="#D7E3FE"
                        strokeWidth={5}
                        progressColor={stat.fill}
                        useParentResponsive={true}
                        label={stat.icon}
                        strokeClassName="dark:stroke-gray-300"
                      />
                    </div>
                    <div className="">
                      <Text className="mb-1 text-sm font-medium text-gray-500">
                        {stat.title}
                      </Text>
                      <Title
                        as="h4"
                        className="mb-1 text-xl font-semibold text-gray-900"
                      >
                        {stat.metric}
                        <span className="inline-block text-sm font-normal text-gray-500">
                          &nbsp;von{' '}
                          {fileStatsQuery.data?.totalStorage &&
                            formatFileSize(fileStatsQuery.data?.s3TotalSize)}
                        </span>
                      </Title>
                    </div>
                  </div>
                </MetricCard>
              </Skeleton>
            );
          })}
        </div>
      </div>
      <Button
        title="Next"
        variant="text"
        ref={sliderNextBtn}
        onClick={() => scrollToTheRight()}
        className="!absolute right-0 top-0 z-10 !h-full w-8 !justify-end rounded-none bg-gradient-to-l from-white via-white to-transparent px-0  text-gray-500 hover:text-black dark:from-gray-50/80 dark:via-gray-50/80 3xl:hidden"
      >
        <PiCaretRightBold className="h-5 w-5" />
      </Button>
    </div>
  );
}
