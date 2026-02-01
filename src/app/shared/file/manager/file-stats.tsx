'use client';

import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { useScrollableSlider } from '@/hooks/use-scrollable-slider';
import { PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi';
import MetricCard from '@/components/cards/metric-card';
import CircleProgressBar from '@/components/charts/circle-progressbar';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { uploadApi } from '@/data/api/upload-api';
import React from 'react';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { formatFileSize } from '@/utils/file-size';
import { Skeleton } from '@heroui/react';
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileArchive,
  FaFileImage,
  FaFileAlt,
  FaFileCode,
  FaFileAudio,
  FaFileVideo,
  FaHdd,
} from 'react-icons/fa';

type FileStatsType = {
  className?: string;
};

// @md:grid-cols-2 @2xl:grid-cols-3 @3xl:grid-cols-4 @7xl:grid-cols-5
export default function FileStats({ className }: FileStatsType) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const {
    sliderEl,
    sliderPrevBtn,
    sliderNextBtn,
    scrollToTheRight,
    scrollToTheLeft,
  } = useScrollableSlider();

  const fileStatsQuery = useQuery({
    queryKey: [QUERY_KEYS.FILES_ANALYTICS],
    queryFn: () => uploadApi.getAnalytics(),
    select: (response) => {
      // Backend returns { success, message, data: { totalStorage, storageByType, ... } }
      // But Axios or interceptor extracts it, so response.data = the actual payload
      return (response?.data as any) || {};
    },
  });

  // Handle error with useEffect (v5 pattern)
  React.useEffect(() => {
    if (fileStatsQuery.error) {
      showError(t('toast.errors.loadStatistics'), {
        title: t('error'),
      });
    }
  }, [fileStatsQuery.error, t, showError]);

  const statsData = React.useMemo(() => {
    if (!fileStatsQuery.data) return [];
    const { totalStorage, storageByType, countByType, s3ObjectCount } =
      fileStatsQuery.data;

    // Guard against undefined/null values
    if (!storageByType || typeof storageByType !== 'object') return [];

    // Map MIME types to display info
    const typeMap = {
      'image/svg+xml': {
        title: 'SVG-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'image/jpeg': {
        title: 'JPEG-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'image/png': {
        title: 'PNG-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'image/webp': {
        title: 'WebP-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'image/gif': {
        title: 'GIF-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'image/heic': {
        title: 'HEIC-Bilder',
        icon: <FaFileImage className="h-10 w-10 text-pink-500" />,
        fill: '#f3962d',
      },
      'application/pdf': {
        title: 'PDF-Dokumente',
        icon: <FaFilePdf className="h-10 w-10 text-red-600" />,
        fill: '#6d98ff',
      },
      'application/msword': {
        title: 'Word-Dokumente',
        icon: <FaFileWord className="h-10 w-10 text-blue-600" />,
        fill: '#2b579a',
      },
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        {
          title: 'Word-Dokumente',
          icon: <FaFileWord className="h-10 w-10 text-blue-600" />,
          fill: '#2b579a',
        },
      'application/vnd.ms-excel': {
        title: 'Excel-Tabellen',
        icon: <FaFileExcel className="h-10 w-10 text-green-600" />,
        fill: '#217346',
      },
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        title: 'Excel-Tabellen',
        icon: <FaFileExcel className="h-10 w-10 text-green-600" />,
        fill: '#217346',
      },
      'application/vnd.ms-powerpoint': {
        title: 'PowerPoint-Präsentationen',
        icon: <FaFilePowerpoint className="h-10 w-10 text-orange-600" />,
        fill: '#d24726',
      },
      'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        {
          title: 'PowerPoint-Präsentationen',
          icon: <FaFilePowerpoint className="h-10 w-10 text-orange-600" />,
          fill: '#d24726',
        },
      'application/zip': {
        title: 'ZIP-Archive',
        icon: <FaFileArchive className="h-10 w-10 text-yellow-700" />,
        fill: '#4c5c75',
      },
      'application/x-rar-compressed': {
        title: 'RAR-Archive',
        icon: <FaFileArchive className="h-10 w-10 text-yellow-700" />,
        fill: '#4c5c75',
      },
      'application/gzip': {
        title: 'GZIP-Archive',
        icon: <FaFileArchive className="h-10 w-10 text-yellow-700" />,
        fill: '#4c5c75',
      },
      'audio/mpeg': {
        title: 'MP3-Audio',
        icon: <FaFileAudio className="h-10 w-10 text-indigo-600" />,
        fill: '#a259ff',
      },
      'audio/wav': {
        title: 'WAV-Audio',
        icon: <FaFileAudio className="h-10 w-10 text-indigo-600" />,
        fill: '#a259ff',
      },
      'video/mp4': {
        title: 'MP4-Video',
        icon: <FaFileVideo className="h-10 w-10 text-red-600" />,
        fill: '#ff7262',
      },
      'video/quicktime': {
        title: 'MOV-Video',
        icon: <FaFileVideo className="h-10 w-10 text-red-600" />,
        fill: '#ff7262',
      },
      'text/plain': {
        title: 'Textdateien',
        icon: <FaFileAlt className="h-10 w-10 text-gray-600" />,
        fill: '#6d98ff',
      },
      'text/csv': {
        title: 'CSV-Dateien',
        icon: <FaFileCode className="h-10 w-10 text-green-600" />,
        fill: '#217346',
      },
      'application/xml': {
        title: 'XML-Dateien',
        icon: <FaFileCode className="h-10 w-10 text-purple-600" />,
        fill: '#6d98ff',
      },
      'application/json': {
        title: 'JSON-Dateien',
        icon: <FaFileCode className="h-10 w-10 text-yellow-600" />,
        fill: '#6d98ff',
      },
    };

    // Build stats array
    const statsArr = Object.keys(storageByType).map((type, idx) => {
      const info = typeMap[type as keyof typeof typeMap] || {
        title: type,
        icon: <FaHdd className="h-10 w-10 text-gray-400" />,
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
      icon: <FaHdd className="h-12 w-10 text-gray-400" />,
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
