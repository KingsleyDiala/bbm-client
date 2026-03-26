'use client';

import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import adkApi, { AppointmentRating, AdkStage } from '@/data/api/fs-manager/adk-api';
import { useLocale } from 'next-intl';
import { Loader } from '@/components/ui/loader';

const STAGE_LABELS: Record<AdkStage, { de: string; en: string }> = {
  BASIC: { de: 'Grundstufe', en: 'Basic' },
  INTERMEDIATE: { de: 'Aufbaustufe', en: 'Intermediate' },
  ADVANCED: { de: 'Leistungsstufe', en: 'Advanced' },
  SPECIAL_DRIVES: { de: 'Sonderfahrten', en: 'Special Drives' },
  EXAM_PREPARATION: { de: 'Reife-/Teststufe', en: 'Exam Prep' },
  BASIC_DRIVING_TASKS: { de: 'Grundfahraufgaben', en: 'Basic Driving Tasks' },
};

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
  const locale = useLocale();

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

  const stageOrder: AdkStage[] = [
    'BASIC',
    'INTERMEDIATE',
    'ADVANCED',
    'SPECIAL_DRIVES',
    'EXAM_PREPARATION',
    'BASIC_DRIVING_TASKS',
  ];

  const presentStages = stageOrder.filter((s) => grouped[s]?.length);

  return (
    <div className="flex flex-col gap-4 p-1">
      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">
          ADK-Bewertungen dieses Termins
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          aria-label="Schließen"
        >
          ×
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader />
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-600 py-4 text-center">
          Fehler beim Laden der Bewertungen.
        </p>
      )}

      {!isLoading && !isError && ratings.length === 0 && (
        <p className="text-sm text-gray-500 py-4 text-center">
          Für diesen Termin wurden keine ADK-Bewertungen erfasst.
        </p>
      )}

      {!isLoading && !isError && presentStages.length > 0 && (
        <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {presentStages.map((stage) => (
            <div key={stage}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {locale === 'de'
                    ? STAGE_LABELS[stage]?.de
                    : STAGE_LABELS[stage]?.en}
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
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {r.topicNumber}. {r.topicNameDe}
                      </span>
                      {r.note && (
                        <span className="text-xs text-gray-500 truncate">
                          {r.note}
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
