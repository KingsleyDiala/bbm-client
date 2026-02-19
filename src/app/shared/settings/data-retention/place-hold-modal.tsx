'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePlaceHold, useRetentionConfigs } from '@/hooks/api/use-retention';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Select, { SelectOption } from '@/components/ui/select';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

export default function PlaceHoldModal() {
  const t = useTranslations('retention');
  const { closeModal } = useStackedModal();
  const placeHold = usePlaceHold();
  const { data: configs } = useRetentionConfigs(false);

  const [entityName, setEntityName] = useState('');
  const [entityId, setEntityId] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const entityOptions = configs
    ? configs.map((c) => ({
        value: c.entity_name,
        name: t(`entities.${c.entity_name}`) || c.display_name,
        label: t(`entities.${c.entity_name}`) || c.display_name,
      }))
    : [];

  const handleSubmit = async () => {
    if (!entityName || !reason) return;

    await placeHold.mutateAsync({
      entity_name: entityName,
      entity_id: entityId || null,
      reason,
      notes: notes || undefined,
    });

    closeModal();
  };

  const isValid = entityName.length > 0 && reason.length > 0;

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900">
        {t('holds.placeHoldTitle')}
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        {t('holds.placeHoldDescription')}
      </p>

      <div className="mt-6 space-y-4">
        {/* Entity Name Select */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('holds.entityName')} *
          </label>
          <Select
            color="primary"
            options={entityOptions}
            value={entityOptions.find((o) => o.value === entityName) || null}
            onChange={(option: SelectOption) =>
              setEntityName(option.value as string)
            }
            placeholder={t('holds.selectEntity')}
          />
        </div>

        {/* Entity ID (optional) */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('holds.entityId')}
          </label>
          <Input
            color="primary"
            value={entityId}
            onChange={(e) => setEntityId(e.target.value)}
            placeholder={t('holds.entityIdPlaceholder')}
          />
          <p className="mt-1 text-xs text-gray-500">
            {t('holds.entityIdHelp')}
          </p>
        </div>

        {/* Reason (required) */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('holds.reason')} *
          </label>
          <Input
            color="primary"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('holds.reasonPlaceholder')}
            maxLength={500}
          />
        </div>

        {/* Notes (optional) */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('holds.notes')}
          </label>
          <Textarea
            color="primary"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('holds.notesPlaceholder')}
            rows={3}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={closeModal}>
          {t('actions.cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          disabled={!isValid}
          isLoading={placeHold.isPending}
        >
          {t('holds.placeHold')}
        </Button>
      </div>
    </div>
  );
}
