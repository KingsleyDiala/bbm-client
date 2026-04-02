'use client';

import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import { useTranslations } from 'next-intl';
import adkApi, { AppointmentRating, AdkStage } from '@/data/api/fs-manager/adk-api';

const STAGE_ORDER: AdkStage[] = [
  'BASIC',
  'INTERMEDIATE',
  'ADVANCED',
  'SPECIAL_DRIVES',
  'EXAM_PREPARATION',
  'BASIC_DRIVING_TASKS',
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? 'text-amber-400' : 'text-gray-300'}
        >
          ★
        </span>
      ))}
    </div>
  );
}

interface AppointmentAdkRatingsModalProps {
  appointmentId: string;
  onClose: () => void;
}

export default function AppointmentAdkRatingsModal({
  appointmentId,
  onClose,
}: AppointmentAdkRatingsModalProps) {
  const t = useTranslations('common.adk');
  const tModal = useTranslations('common.adk.ratingsModal');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['adk-appointment-ratings', appointmentId],
    queryFn: () => adkApi.getAppointmentRatings(appointmentId),
  });

  const ratings = data?.data ?? [];

  // Group by stage
  const grouped = ratings.reduce<Record<string, AppointmentRating[]>>(
    (acc, rating) => {
      const group = acc[rating.stage] ?? [];
      group.push(rating);
      acc[rating.stage] = group;
      return acc;
    },
    {}
  );

  const presentStages = STAGE_ORDER.filter((s) => grouped[s]?.length);

  return (
    <div className="flex flex-col gap-4 p-1">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-2">
        <h3 className="text-base font-semibold text-gray-1000">
          {tModal('title')}
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          aria-label={tModal('close')}
        >
          ×
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader />
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="py-4 text-center text-sm text-red-600">
          {tModal('errorLoading')}
        </p>
      )}

      {/* Empty */}
      {!isLoading && !isError && ratings.length === 0 && (
        <p className="py-4 text-center text-sm text-gray-500">
          {tModal('noRatings')}
        </p>
      )}

      {/* Ratings by stage */}
      {!isLoading && !isError && presentStages.length > 0 && (
        <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto pr-1">
          {presentStages.map((stage) => (
            <div key={stage}>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {t(`stages.${stage}`)}
                </span>
                {stage === 'BASIC_DRIVING_TASKS' && (
                  <Badge renderAsDot color="success" />
                )}
              </div>
              <div className="flex flex-col gap-2">
                {grouped[stage]!.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium text-gray-1000">
                        {r.topicNumber}. {r.topicNameDe}
                      </span>
                      {r.note && (
                        <span className="truncate text-xs text-gray-500">
                          {tModal('note')}: {r.note}
                        </span>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      <StarRating rating={r.rating} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
