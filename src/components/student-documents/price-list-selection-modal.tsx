'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { IoClose } from 'react-icons/io5';
import SelectDropdown from '@/components/ui/select-dropdown';
import { Loader } from '@/components/ui/loader';
import { Button } from 'rizzui';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import type { TPriceList } from 'store/fs-manager/finsuite/price-list-store';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface PriceListSelectionModalProps {
  documentType: TDocumentType;
  onConfirm: (priceListId: string) => void;
  onCancel: () => void;
}

export default function PriceListSelectionModal({
  documentType,
  onConfirm,
  onCancel,
}: PriceListSelectionModalProps) {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');
  const [isLoading, setIsLoading] = useState(true);
  const [priceLists, setPriceLists] = useState<TPriceList[]>([]);
  const [selectedPriceListId, setSelectedPriceListId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Fetch available price lists on mount
  useEffect(() => {
    const fetchPriceLists = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await priceListApi.getAll();
        // Filter out deleted and archived price lists
        const activePriceLists = (response.data || []).filter(
          (pl) => !pl.deleted_at && !pl.archived_at
        );
        setPriceLists(activePriceLists);

        // Auto-select if only one price list is available
        if (activePriceLists.length === 1) {
          setSelectedPriceListId(activePriceLists[0].id);
        }

        // Auto-select standard price list if available
        const standardList = activePriceLists.find((pl) => pl.is_standard);
        if (standardList) {
          setSelectedPriceListId(standardList.id);
        }
      } catch (err) {
        console.error('Error fetching price lists:', err);
        setError(t('studentDocuments.priceListFetchError'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchPriceLists();
  }, [t]);

  const handleConfirm = () => {
    if (!selectedPriceListId) {
      setError(t('studentDocuments.priceListRequired'));
      return;
    }
    onConfirm(selectedPriceListId);
  };

  // Show loader while fetching price lists
  if (isLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center p-6">
        <Loader size="lg" />
      </div>
    );
  }

  // Show error if no price lists available
  if (priceLists.length === 0) {
    return (
      <div className="relative p-6">
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label={tCommon('close')}
        >
          <IoClose className="h-6 w-6" />
        </button>

        <h2 className="mb-4 pr-8 text-xl font-semibold">
          {t('studentDocuments.selectPriceList')}
        </h2>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-medium text-amber-700">
            {t('studentDocuments.noPriceListsAvailable')}
          </p>
          <p className="mt-2 text-sm text-amber-600">
            {t('studentDocuments.noPriceListsDescription')}
          </p>
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={onCancel}>
            {tCommon('close')}
          </Button>
        </div>
      </div>
    );
  }

  // Format price lists for select dropdown
  const priceListOptions = priceLists.map((pl) => ({
    value: pl.id,
    name: pl.is_standard ? `${pl.name} (Standard)` : pl.name,
  }));

  return (
    <div className="relative p-6">
      {/* Close button */}
      <button
        onClick={onCancel}
        className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        aria-label={tCommon('close')}
      >
        <IoClose className="h-6 w-6" />
      </button>

      <h2 className="mb-2 pr-8 text-xl font-semibold">
        {t('studentDocuments.selectPriceList')}
      </h2>

      <p className="mb-6 text-sm text-gray-600">
        {t('studentDocuments.selectPriceListDescription', {
          documentType: documentType.label,
        })}
      </p>

      {/* Price List Selector */}
      <div className="mb-6">
        <SelectDropdown
          name="priceList"
          label={t('studentDocuments.priceList')}
          placeholder={t('studentDocuments.priceListPlaceholder')}
          options={priceListOptions}
          value={selectedPriceListId}
          onChange={(value) => {
            setSelectedPriceListId(value as string);
            setError(null);
          }}
          returnType="string"
          variant="bordered"
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleConfirm}
          disabled={!selectedPriceListId}
        >
          {t('studentDocuments.generateCostEstimate')}
        </Button>
      </div>
    </div>
  );
}
