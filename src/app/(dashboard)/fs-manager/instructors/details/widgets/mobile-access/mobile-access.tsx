'use client';

import React, { useCallback, useState } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import instructorMobileSettingsApi, {
  type InstructorMobileSettingsUpdate,
  type MobileSession,
} from '@/data/api/helper/fahrschule/instructor-mobile-settings';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

import toast from 'react-hot-toast';
import cn from '@/utils/class-names';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { formatDate } from '@/utils/format-date';
import { Loader } from 'rizzui';
import SwitchComponent from '@/components/ui/switch-component';

const QUERY_KEY = 'instructor-mobile-settings';

interface MobileAccessProps {
  instructorId: string;
}

export default function MobileAccess({ instructorId }: MobileAccessProps) {
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'instructor-detail-view',
    'mobile-access',
    false
  );
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  // Fetch settings + sessions
  const {
    data: responseData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [QUERY_KEY, instructorId],
    queryFn: async () => {
      const res = await instructorMobileSettingsApi.getSettings(instructorId);
      return res.data.data;
    },
    enabled: !!instructorId,
    staleTime: 30_000,
  });

  const settings = responseData?.settings;
  const sessions = responseData?.sessions ?? [];
  const lastLogin = responseData?.last_login;

  // Update mutation with optimistic updates
  const updateMutation = useMutation({
    mutationFn: (data: InstructorMobileSettingsUpdate) =>
      instructorMobileSettingsApi.updateSettings(instructorId, data),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEY, instructorId] });
      const previous = queryClient.getQueryData([QUERY_KEY, instructorId]);
      queryClient.setQueryData([QUERY_KEY, instructorId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          settings: { ...old.settings, ...data },
        };
      });
      return { previous };
    },
    onSuccess: (res) => {
      toast.success(res.data.message || t('mobileAccess.settingsUpdated'));
    },
    onError: (error: unknown, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData([QUERY_KEY, instructorId], context.previous);
      }
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err?.response?.data?.message || t('mobileAccess.updateFailed')
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, instructorId] });
    },
  });

  // Revoke all sessions mutation
  const revokeAllMutation = useMutation({
    mutationFn: () =>
      instructorMobileSettingsApi.revokeAllSessions(instructorId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, instructorId] });
      toast.success(res.data.message || t('mobileAccess.allSessionsRevoked'));
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err?.response?.data?.message || t('mobileAccess.revokeAllFailed')
      );
    },
  });

  // Revoke single session mutation
  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      instructorMobileSettingsApi.revokeSession(instructorId, sessionId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, instructorId] });
      toast.success(res.data.message || t('mobileAccess.sessionRevoked'));
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err?.response?.data?.message || t('mobileAccess.revokeSessionFailed')
      );
    },
  });

  const handleToggle = (
    field: keyof InstructorMobileSettingsUpdate,
    value: boolean
  ) => {
    updateMutation.mutate({ [field]: value });
  };

  const handleRevokeAll = useCallback(() => {
    openModal(
      <DeleteConfirmationModal
        title={t('mobileAccess.revokeAllTitle')}
        description={t('mobileAccess.revokeAllDescription')}
        itemName={t('mobileAccess.allSessions')}
        onConfirm={() => {
          revokeAllMutation.mutate();
          closeModal();
        }}
        onClose={closeModal}
      />,
      { size: 'md', isDismissible: true }
    );
  }, [openModal, closeModal, t, revokeAllMutation]);

  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(
    null
  );

  const handleRevokeSession = (sessionId: string) => {
    setRevokingSessionId(sessionId);
    revokeSessionMutation.mutate(sessionId, {
      onSettled: () => setRevokingSessionId(null),
    });
  };

  const masterEnabled = settings?.mobile_access_enabled ?? true;

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('mobileAccess.title')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>

            <AnimatePresence initial={false}>
              {open && (
                <Disclosure.Panel
                  static
                  as={motion.div}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 500, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  className="overflow-hidden pb-4"
                >
                  <div className="h-full overflow-y-auto border-t border-gray-200 p-4">
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader size="lg" />
                      </div>
                    ) : isError ? (
                      <Text className="py-4 text-center text-red-500">
                        {t('mobileAccess.loadError')}
                      </Text>
                    ) : (
                      <div className="space-y-6">
                        {/* Access Control Section */}
                        <div>
                          <Text className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            {t('mobileAccess.accessControl')}
                          </Text>
                          <div className="space-y-3">
                            <SettingToggle
                              label={t('mobileAccess.mobileLoginAccess')}
                              description={t(
                                'mobileAccess.mobileLoginAccessDescription'
                              )}
                              checked={masterEnabled}
                              onChange={(val) =>
                                handleToggle('mobile_access_enabled', val)
                              }
                              danger={!masterEnabled}
                            />
                            <SettingToggle
                              label={t('mobileAccess.pushNotifications')}
                              description={t(
                                'mobileAccess.pushNotificationsDescription'
                              )}
                              checked={
                                settings?.push_notifications_enabled ?? true
                              }
                              onChange={(val) =>
                                handleToggle('push_notifications_enabled', val)
                              }
                              disabled={!masterEnabled}
                              dimmed={!masterEnabled}
                            />
                            <SettingToggle
                              label={t('mobileAccess.availabilitySelfEdit')}
                              description={t(
                                'mobileAccess.availabilitySelfEditDescription'
                              )}
                              checked={settings?.availability_self_edit ?? true}
                              onChange={(val) =>
                                handleToggle('availability_self_edit', val)
                              }
                              disabled={!masterEnabled}
                              dimmed={!masterEnabled}
                            />
                            <SettingToggle
                              label={t('mobileAccess.studentContacts')}
                              description={t(
                                'mobileAccess.studentContactsDescription'
                              )}
                              checked={
                                settings?.student_contact_visible ?? true
                              }
                              onChange={(val) =>
                                handleToggle('student_contact_visible', val)
                              }
                              disabled={!masterEnabled}
                              dimmed={!masterEnabled}
                            />
                          </div>
                        </div>

                        {/* Feature Restrictions Section */}
                        <div>
                          <Text className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            {t('mobileAccess.featureRestrictions')}
                          </Text>
                          <div className="space-y-3">
                            <div
                              className={cn(
                                'flex items-center justify-between rounded-lg bg-gray-0 p-3',
                                !masterEnabled &&
                                  'pointer-events-none opacity-50'
                              )}
                            >
                              <div>
                                <Text className="text-sm font-medium">
                                  {t('mobileAccess.lessonManagement')}
                                </Text>
                                <Text className="text-xs text-gray-500">
                                  {t(
                                    'mobileAccess.lessonManagementDescription'
                                  )}
                                </Text>
                              </div>
                              <select
                                style={{
                                  WebkitAppearance: 'none',
                                  MozAppearance: 'none',
                                  appearance: 'none',
                                  backgroundImage: 'none',
                                }}
                                className="cursor-pointer rounded-md border border-gray-300 bg-gray-0 px-3 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                value={
                                  settings?.lesson_management_mode ?? 'FULL'
                                }
                                onChange={(e) =>
                                  updateMutation.mutate({
                                    lesson_management_mode: e.target.value as
                                      | 'FULL'
                                      | 'READ_ONLY',
                                  })
                                }
                                disabled={!masterEnabled}
                                aria-label={t('mobileAccess.lessonManagement')}
                              >
                                <option value="FULL">
                                  {t('mobileAccess.fullAccess')}
                                </option>
                                <option value="READ_ONLY">
                                  {t('mobileAccess.readOnly')}
                                </option>
                              </select>
                            </div>
                            <SettingToggle
                              label={t('mobileAccess.documentAccess')}
                              description={t(
                                'mobileAccess.documentAccessDescription'
                              )}
                              checked={
                                settings?.document_access_enabled ?? true
                              }
                              onChange={(val) =>
                                handleToggle('document_access_enabled', val)
                              }
                              disabled={!masterEnabled}
                              dimmed={!masterEnabled}
                            />
                            <SettingToggle
                              label={t('mobileAccess.offlineCaching')}
                              description={t(
                                'mobileAccess.offlineCachingDescription'
                              )}
                              checked={
                                settings?.offline_caching_enabled ?? true
                              }
                              onChange={(val) =>
                                handleToggle('offline_caching_enabled', val)
                              }
                              disabled={!masterEnabled}
                              dimmed={!masterEnabled}
                            />
                          </div>
                        </div>

                        {/* Active Sessions Section */}
                        <div>
                          <div className="mb-3 flex items-center justify-between">
                            <Text className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                              {t('mobileAccess.activeSessions')} (
                              {sessions.length})
                            </Text>
                            {sessions.length > 0 && (
                              <Button
                                variant="text"
                                color="danger"
                                size="sm"
                                onClick={handleRevokeAll}
                                isLoading={revokeAllMutation.isPending}
                              >
                                {t('mobileAccess.revokeAll')}
                              </Button>
                            )}
                          </div>
                          {sessions.length === 0 ? (
                            <Text className="py-3 text-center text-sm text-gray-400">
                              {t('mobileAccess.noActiveSessions')}
                            </Text>
                          ) : (
                            <div className="space-y-2">
                              {sessions.map((session: MobileSession) => (
                                <SessionRow
                                  key={session.id}
                                  session={session}
                                  onRevoke={handleRevokeSession}
                                  isRevoking={revokingSessionId === session.id}
                                  t={t}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Last Login */}
                        {lastLogin && (
                          <div>
                            <Text className="mb-1 text-sm font-semibold uppercase tracking-wider text-gray-500">
                              {t('mobileAccess.lastLogin')}
                            </Text>
                            <Text className="text-sm text-gray-600">
                              {formatDate(
                                new Date(lastLogin),
                                'dd.MM.yyyy, HH:mm'
                              )}
                            </Text>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Disclosure.Panel>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

function SettingToggle({
  label,
  description,
  checked,
  onChange,
  disabled,
  dimmed,
  danger,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  dimmed?: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg bg-gray-0 p-3',
        dimmed && 'pointer-events-none opacity-50'
      )}
    >
      <div className="mr-4">
        <Text
          className={cn(
            'text-sm font-medium',
            danger && !checked && 'text-red-600'
          )}
        >
          {label}
        </Text>
        {description && (
          <Text className="text-xs text-gray-500">{description}</Text>
        )}
      </div>
      <SwitchComponent
        isSelected={checked}
        onValueChange={onChange}
        isDisabled={disabled}
      />
    </div>
  );
}

function SessionRow({
  session,
  onRevoke,
  isRevoking,
  t,
}: {
  session: MobileSession;
  onRevoke: (id: string) => void;
  isRevoking: boolean;
  t: (key: any) => string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-gray-0 p-3">
      <div>
        <Text className="text-sm font-medium">
          {session.browser || t('mobileAccess.unknownBrowser')} &middot;{' '}
          {session.os || t('mobileAccess.unknownOS')}
        </Text>
        <Text className="text-xs text-gray-500">
          {session.last_active
            ? formatDate(new Date(session.last_active), 'dd.MM.yyyy, HH:mm')
            : '-'}
        </Text>
      </div>
      <Button
        variant="text"
        color="danger"
        size="sm"
        onClick={() => onRevoke(session.id)}
        isLoading={isRevoking}
      >
        {t('mobileAccess.revokeSession')}
      </Button>
    </div>
  );
}
