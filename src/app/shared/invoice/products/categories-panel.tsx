'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  PiPencil,
  PiTrash,
  PiPlus,
  PiCaretRight,
  PiMagnifyingGlassBold,
  PiFoldersDuotone,
  PiFolder,
  PiFolderOpen,
  PiWarning,
  PiX,
} from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Input } from '@/components/ui/input';
import { Spinner } from '@heroui/react';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import {
  useProductCategories,
  useDeleteCategory,
} from '@/hooks/api/use-products';
import { type ProductCategory } from '@/data/api/helper/standalone/product-data';
import { useStackedModal } from '../../modal-views/modal-stack';
import CreateCategoryModal from './create-category-modal';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

// Delete confirmation component that requires typing "delete"
function DeleteCategoryConfirmation({
  category,
  businessId,
  onSuccess,
  onClose,
}: {
  category: ProductCategory;
  businessId: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const deleteCategoryMutation = useDeleteCategory();

  const isConfirmValid = confirmText.toLowerCase() === 'delete';

  const handleDelete = async () => {
    if (!isConfirmValid) return;

    setError(null);
    try {
      const response = await deleteCategoryMutation.mutateAsync({
        categoryId: category.id,
        businessId,
      });
      toast.success(response?.message || t('category.success.deleted'));
      onSuccess();
      onClose();
    } catch (err) {
      let errorMessage: string;
      if (err instanceof AxiosError) {
        errorMessage =
          err.response?.data?.message || t('category.errors.deleteFailed');
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else {
        errorMessage = t('category.errors.deleteFailed');
      }
      setError(errorMessage);
    }
  };

  return (
    <div className="p-1">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
          <PiWarning className="h-5 w-5 text-red-600" />
        </div>
        <div>
          <Title as="h5" className="mb-1 font-semibold">
            {t('category.delete')}
          </Title>
          <Text className="text-sm text-gray-600">
            {t('confirmations.deleteCategory')}
          </Text>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
        <Text className="text-sm font-medium text-gray-900">
          {category.name}
        </Text>
        {category.description && (
          <Text className="mt-0.5 text-xs text-gray-500">
            {category.description}
          </Text>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <Text className="text-sm text-red-700">{error}</Text>
        </div>
      )}

      <div className="mb-4">
        <Text className="mb-2 text-sm text-gray-600">
          {tCommon('deleteConfirmation.typeToConfirm', { word: 'delete' })}
        </Text>
        <Input
          placeholder="delete"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          {t('actions.cancel')}
        </Button>
        <Button
          color="danger"
          onClick={handleDelete}
          disabled={!isConfirmValid}
          isLoading={deleteCategoryMutation.isPending}
        >
          {t('actions.delete')}
        </Button>
      </div>
    </div>
  );
}

interface CategoriesPanelProps {
  businessId: string;
}

export default function CategoriesPanel({ businessId }: CategoriesPanelProps) {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const { openModal, closeModal } = useStackedModal();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  const { data: categoriesData, isLoading } = useProductCategories(businessId);
  const categories = categoriesData?.categories || [];

  // Filter categories by search term
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Build tree structure - only show root categories (no parent)
  const rootCategories = filteredCategories.filter((cat) => !cat.parent_id);

  // Get children for a category
  const getChildren = (parentId: string) =>
    filteredCategories.filter((cat) => cat.parent_id === parentId);

  const toggleExpanded = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handleCreateCategory = () => {
    openModal(<CreateCategoryModal businessId={businessId} />, {
      size: 'lg',
      className: 'max-w-[600px]',
    });
  };

  const handleEditCategory = (category: ProductCategory) => {
    openModal(
      <CreateCategoryModal businessId={businessId} category={category} />,
      {
        size: 'lg',
        className: 'max-w-[600px]',
      }
    );
  };

  const handleDeleteCategory = (category: ProductCategory) => {
    openModal(
      <DeleteCategoryConfirmation
        category={category}
        businessId={businessId}
        onSuccess={() => {}}
        onClose={closeModal}
      />,
      { size: 'sm' }
    );
  };

  const renderCategory = (category: ProductCategory, level: number = 0) => {
    const children = getChildren(category.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedCategories.has(category.id);
    const productCount = category._count?.products || 0;

    return (
      <div key={category.id}>
        <div
          className={cn(
            'group flex items-center gap-2 rounded-lg py-2.5 transition-colors hover:bg-gray-200',
            level > 0 ? 'pl-6' : 'pl-2'
          )}
        >
          {/* Expand/collapse button - only show if has children */}
          {hasChildren && (
            <button
              type="button"
              onClick={() => toggleExpanded(category.id)}
              className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded transition-transform hover:bg-gray-300"
            >
              <PiCaretRight
                className={cn(
                  'h-3.5 w-3.5 text-gray-500 transition-transform',
                  isExpanded && 'rotate-90'
                )}
              />
            </button>
          )}

          {/* Folder icon */}
          {isExpanded && hasChildren ? (
            <PiFolderOpen className="h-6 w-6 flex-shrink-0 text-primary" />
          ) : (
            <PiFolder className="h-6 w-6 flex-shrink-0 text-gray-500" />
          )}

          {/* Category info */}
          <div className="min-w-0 flex-1">
            <Text className="truncate font-medium text-gray-900">
              {category.name}
            </Text>
            {(category.description || productCount > 0) && (
              <Text className="truncate text-xs text-gray-500">
                {productCount > 0 &&
                  `${productCount} ${t('product.title').toLowerCase()}`}
                {productCount > 0 && category.description && ' • '}
                {category.description}
              </Text>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <ActionIcon
              size="sm"
              variant="text"
              onClick={() => handleEditCategory(category)}
              className="text-gray-500 hover:text-primary"
            >
              <PiPencil className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              size="sm"
              variant="text"
              onClick={() => handleDeleteCategory(category)}
              className="text-gray-500 hover:text-red-500"
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
          </div>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="border-l border-gray-200">
            {children.map((child) => renderCategory(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PiFoldersDuotone className="h-5 w-5" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('category.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {categories.length} {t('category.title').toLowerCase()}
            </Text>
          </div>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Search */}
      <div className="mb-4">
        <Input
          size="lg"
          type="search"
          color="primary"
          placeholder={tForms('search')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          prefix={<PiMagnifyingGlassBold className="h-4 w-4" />}
          clearable
          onClear={() => setSearchTerm('')}
          inputClassName="h-9"
        />
      </div>

      {/* Category List */}
      <SimpleBar className="max-h-[50vh] min-h-[200px]">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size="md" color="primary" />
          </div>
        ) : rootCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-200">
              <PiFoldersDuotone className="h-8 w-8 text-gray-400" />
            </div>
            <Text className="mb-4 text-gray-500">
              {searchTerm
                ? t('emptyStates.noSearchResults')
                : t('category.emptyState')}
            </Text>
            {!searchTerm && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleCreateCategory}
              >
                <PiPlus className="me-1 h-4 w-4" />
                {t('category.create')}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {rootCategories.map((category) => renderCategory(category))}
          </div>
        )}
      </SimpleBar>

      {/* Footer */}
      <div className="mt-4 border-t border-gray-200 pt-4">
        <Button
          size="lg"
          color="primary"
          className="w-full"
          onClick={handleCreateCategory}
        >
          <PiPlus className="me-1.5 h-4 w-4" />
          {t('category.create')}
        </Button>
      </div>
    </div>
  );
}
