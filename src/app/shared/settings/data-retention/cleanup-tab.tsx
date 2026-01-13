"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  useCleanupStatus,
  useCleanupPreview,
  useTriggerCleanup,
} from "@/hooks/api/use-retention";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";
import {
  PiClockCountdown,
  PiPlay,
  PiWarning,
  PiCalendarBlank,
  PiGlobe,
  PiArrowsClockwise,
  PiCheckCircle,
  PiXCircle,
  PiSpinner,
  PiTimer,
} from "react-icons/pi";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import cn from "@/utils/class-names";

function StatusCard({
  title,
  value,
  icon: Icon,
  className,
}: {
  title: string;
  value: string | React.ReactNode;
  icon: React.ElementType;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-gray-200 bg-gray-0 p-4",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-gray-100 p-2">
          <Icon className="h-5 w-5 text-gray-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function PreviewTable() {
  const t = useTranslations("retention");
  const { data: preview, isLoading } = useCleanupPreview();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!preview || preview.entities.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
        <p className="text-gray-500">{t("cleanup.noPendingRecords")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              {t("configTable.entity")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
              {t("configTable.pendingCount")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
              {t("cleanup.oldestRecord")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-gray-0">
          {preview.entities
            .filter((e) => e.pendingCount > 0)
            .map((entity) => (
              <tr key={entity.entityName}>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-medium text-gray-900">
                    {t(`entities.${entity.entityName}`) || entity.displayName}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-center">
                  <Badge variant="flat" color="warning">
                    {entity.pendingCount}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                  {entity.oldestRecord
                    ? format(new Date(entity.oldestRecord), "dd.MM.yyyy HH:mm", {
                        locale: de,
                      })
                    : "-"}
                </td>
              </tr>
            ))}
        </tbody>
        <tfoot className="bg-gray-50">
          <tr>
            <td className="px-4 py-3 font-medium text-gray-900">
              {t("cleanup.totalPending")}
            </td>
            <td className="px-4 py-3 text-center">
              <Badge variant="flat" color="danger" className="text-base">
                {preview.totalPending}
              </Badge>
            </td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default function CleanupTab() {
  const t = useTranslations("retention");
  const { data: status, isLoading: statusLoading } = useCleanupStatus();
  const { data: preview } = useCleanupPreview();
  const triggerCleanup = useTriggerCleanup();
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleTriggerCleanup = async () => {
    await triggerCleanup.mutateAsync();
    setShowConfirmModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Status Section */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          {t("cleanup.status")}
        </h3>

        {statusLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : status ? (
          <>
            {/* Running indicator */}
            {status.isRunning && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
                <PiSpinner className="h-5 w-5 animate-spin text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {t("cleanup.statusRunning")}
                </span>
              </div>
            )}

            {/* Consecutive failures warning */}
            {status.consecutiveFailures > 0 && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
                <PiXCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-medium text-red-800">
                  {t("cleanup.consecutiveFailures", {
                    count: status.consecutiveFailures,
                  })}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              <StatusCard
                title={t("cleanup.schedule")}
                value={status.scheduleDescription || status.schedule}
                icon={PiClockCountdown}
              />
              <StatusCard
                title={t("cleanup.lastRun")}
                value={
                  status.lastRunAt
                    ? format(new Date(status.lastRunAt), "dd.MM.yyyy HH:mm", {
                        locale: de,
                      })
                    : t("cleanup.never")
                }
                icon={PiCalendarBlank}
              />
              <StatusCard
                title={t("cleanup.nextRun")}
                value={
                  status.nextRunAt
                    ? format(new Date(status.nextRunAt), "dd.MM.yyyy HH:mm", {
                        locale: de,
                      })
                    : "-"
                }
                icon={PiArrowsClockwise}
              />
              <StatusCard
                title={t("cleanup.lastResult")}
                value={
                  status.lastRunResult ? (
                    <span
                      className={cn(
                        "flex items-center gap-1",
                        status.lastRunResult.success
                          ? "text-green-600"
                          : "text-red-600"
                      )}
                    >
                      {status.lastRunResult.success ? (
                        <>
                          <PiCheckCircle className="h-4 w-4" />
                          {t("cleanup.success")}
                        </>
                      ) : (
                        <>
                          <PiXCircle className="h-4 w-4" />
                          {t("cleanup.failed")}
                        </>
                      )}
                    </span>
                  ) : (
                    "-"
                  )
                }
                icon={
                  status.lastRunResult?.success ? PiCheckCircle : PiXCircle
                }
              />
              <StatusCard
                title={t("cleanup.duration")}
                value={
                  status.lastRunResult
                    ? `${(status.lastRunResult.durationMs / 1000).toFixed(2)}s`
                    : "-"
                }
                icon={PiTimer}
              />
            </div>

            {/* Timezone info */}
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              <PiGlobe className="h-4 w-4" />
              <span>
                {t("cleanup.timezone")}: {status.timezone}
              </span>
            </div>
          </>
        ) : null}
      </div>

      {/* Preview Section */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t("cleanup.previewTitle")}
            </h3>
            <p className="text-sm text-gray-500">
              {t("cleanup.previewDescription")}
            </p>
          </div>

          <Button
            onClick={() => setShowConfirmModal(true)}
            disabled={!preview || preview.totalPending === 0}
            className="flex items-center gap-2"
          >
            <PiPlay className="h-4 w-4" />
            {t("cleanup.triggerCleanup")}
          </Button>
        </div>

        <PreviewTable />
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        size="sm"
      >
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-amber-100 p-2">
              <PiWarning className="h-6 w-6 text-amber-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t("cleanup.triggerCleanupConfirm")}
            </h2>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            {t("cleanup.triggerCleanupWarning")}
          </p>

          {preview && preview.totalPending > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-800">
                {preview.totalPending} {t("cleanup.totalPending").toLowerCase()}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmModal(false)}
              disabled={triggerCleanup.isPending}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              color="danger"
              onClick={handleTriggerCleanup}
              isLoading={triggerCleanup.isPending}
            >
              {t("actions.confirm")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
