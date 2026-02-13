'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  PiCalendarBlank,
  PiUsers,
  PiBookOpen,
  PiChalkboardTeacher,
  PiMapPin,
} from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { Text, Badge } from 'rizzui';
import { DateFormatUtils, SupportedLocale } from '@/utils/translation-helpers';
import { useLocale } from 'next-intl';
import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';
import { differenceInDays, parseISO } from 'date-fns';
import { sanitizeHtml } from '@/utils/sanitize-html';

interface CourseDetailsModalProps {
  course: TTrainingCourse;
  closeModal: () => void;
}

export const CourseDetailsModal: React.FC<CourseDetailsModalProps> = ({
  course,
  closeModal,
}) => {
  const { t } = useCommonTranslation();
  const locale = useLocale() as SupportedLocale;

  const getStatusLabel = (status: string): string => {
    switch (status?.toUpperCase()) {
      case 'UPCOMING':
        return t('courseStatus.upcoming');
      case 'IN_PROGRESS':
        return t('courseStatus.ongoing');
      case 'COMPLETED':
        return t('courseStatus.completed');
      case 'CANCELLED':
        return t('courseStatus.cancelled');
      case 'ARCHIVED':
        return t('courseStatus.archived');
      default:
        return status;
    }
  };

  const getStatusBadge = (status: string) => {
    const label = getStatusLabel(status);
    switch (status?.toUpperCase()) {
      case 'UPCOMING':
        return (
          <div className="flex items-center">
            <Badge color="warning" renderAsDot />
            <Text className="ms-2 font-medium text-orange-dark">{label}</Text>
          </div>
        );
      case 'IN_PROGRESS':
        return (
          <div className="flex items-center">
            <Badge color="info" renderAsDot />
            <Text className="ms-2 font-medium text-blue-dark">{label}</Text>
          </div>
        );
      case 'COMPLETED':
        return (
          <div className="flex items-center">
            <Badge color="success" renderAsDot />
            <Text className="ms-2 font-medium text-green-dark">{label}</Text>
          </div>
        );
      case 'CANCELLED':
        return (
          <div className="flex items-center">
            <Badge color="danger" renderAsDot />
            <Text className="ms-2 font-medium text-red-dark">{label}</Text>
          </div>
        );
      case 'ARCHIVED':
        return (
          <div className="flex items-center">
            <Badge renderAsDot className="bg-gray-500" />
            <Text className="ms-2 font-medium text-gray-600">{label}</Text>
          </div>
        );
      default:
        return (
          <div className="flex items-center">
            <Badge renderAsDot className="bg-gray-400" />
            <Text className="ms-2 font-medium text-gray-600">{label}</Text>
          </div>
        );
    }
  };

  const activeLessons =
    course.lessons?.filter(
      (lesson) => lesson.status !== LessonStatus.ARCHIVED
    ) || [];
  const completedLessons =
    course.lessons?.filter(
      (lesson) => lesson.status === LessonStatus.COMPLETED
    ) || [];

  return (
    <div className="w-full rounded-lg">
      {/* Header */}
      <div className="mb-6 border-b border-gray-200 pb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{course.name}</h2>
            {course.description && (
              <div
                className="prose prose-sm mt-2 max-w-none text-gray-600"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(course.description),
                }}
              />
            )}
          </div>
          <div className="ml-4">{getStatusBadge(course.status)}</div>
        </div>
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Date Information */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <PiCalendarBlank className="h-5 w-5 text-gray-700" />
              <Text className="font-semibold text-gray-900">
                {t('courses.dateInformation')}
              </Text>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Text className="text-sm text-gray-600">
                  {t('courses.startDate')}:
                </Text>
                <Text className="text-sm font-medium text-gray-900">
                  {DateFormatUtils.formatDate(
                    course.start_date,
                    'dd MMM yyyy',
                    locale
                  )}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text className="text-sm text-gray-600">
                  {t('courses.endDate')}:
                </Text>
                <Text className="text-sm font-medium text-gray-900">
                  {DateFormatUtils.formatDate(
                    course.end_date,
                    'dd MMM yyyy',
                    locale
                  )}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text className="text-sm text-gray-600">
                  {t('courses.duration')}:
                </Text>
                <Text className="text-sm font-medium text-gray-900">
                  {differenceInDays(
                    parseISO(course.end_date),
                    parseISO(course.start_date)
                  )}{' '}
                  {t('days')}
                </Text>
              </div>
            </div>
          </div>

          {/* Instructor Information */}
          {course.instructor && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiChalkboardTeacher className="h-5 w-5 text-gray-700" />
                <Text className="font-semibold text-gray-900">
                  {t('courses.instructor')}
                </Text>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-lighter text-primary">
                  <Text className="font-semibold">
                    {course.instructor.first_name?.[0]}
                    {course.instructor.last_name?.[0]}
                  </Text>
                </div>
                <div>
                  <Text className="font-medium text-gray-900">
                    {course.instructor.first_name} {course.instructor.last_name}
                  </Text>
                  {course.instructor.email && (
                    <Text className="text-xs text-gray-600">
                      {course.instructor.email}
                    </Text>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Branch Information */}
          {course.branch && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiMapPin className="h-5 w-5 text-gray-700" />
                <Text className="font-semibold text-gray-900">
                  {t('courses.branch')}
                </Text>
              </div>
              <Text className="font-medium text-gray-900">
                {course.branch.name}
              </Text>
              {course.branch.address && (
                <Text className="mt-1 text-sm text-gray-600">
                  {course.branch.address}
                </Text>
              )}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-gray-200 bg-gradient-to-br from-blue-50 to-blue-100 p-4">
              <PiUsers className="mb-2 h-6 w-6 text-blue-600" />
              <Text className="text-2xl font-bold text-gray-900 dark:text-gray-300">
                {course.students?.length || 0}
              </Text>
              <Text className="text-sm text-gray-600">
                {t('courses.students')}
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                {t('courses.maxParticipants')}: {course.max_participants}
              </Text>
            </div>

            <div className="rounded-lg border border-gray-200 bg-gradient-to-br from-green-50 to-green-100 p-4">
              <PiBookOpen className="mb-2 h-6 w-6 text-green-600" />
              <Text className="text-2xl font-bold text-gray-900 dark:text-gray-300">
                {activeLessons.length}
              </Text>
              <Text className="text-sm text-gray-600">
                {t('courses.lessons')}
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                {completedLessons.length} {t('courses.completed')}
              </Text>
            </div>
          </div>

          {/* Classes */}
          {course.classes && course.classes.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiBookOpen className="h-5 w-5 text-gray-700" />
                <Text className="font-semibold text-gray-900">
                  {t('courses.classes')}
                </Text>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.classes.map((cls) => (
                  <Badge
                    key={cls.id}
                    className="bg-primary-lighter text-primary"
                    size="lg"
                  >
                    {cls.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Additional Settings */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <Text className="mb-3 font-semibold text-gray-900">
              {t('courses.settings')}
            </Text>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Text className="text-sm text-gray-600">
                  {t('courses.bookableOnline')}:
                </Text>
                <Badge
                  color={course.bookable_online ? 'success' : 'secondary'}
                  size="sm"
                >
                  {course.bookable_online ? t('yes') : t('no')}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <Text className="text-sm text-gray-600">
                  {t('courses.overbooking')}:
                </Text>
                <Badge
                  color={course.overbooking ? 'warning' : 'secondary'}
                  size="sm"
                >
                  {course.overbooking ? t('enabled') : t('disabled')}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-end border-t border-gray-200 pt-4">
        <Button onClick={closeModal} variant="outline">
          {t('close')}
        </Button>
      </div>
    </div>
  );
};
