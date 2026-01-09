'use client';

/**
 * LessonTypeStep - Step 1: Select Lesson Type
 *
 * First step in the booking wizard where users select:
 * 1. Class (required if student has multiple)
 * 2. Lesson type/product (practice, special trip, etc.)
 *
 * Uses the same API approach as the mobile app - fetching lesson types
 * with prices already resolved from the student's price list.
 */

import React, { useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { PiCar, PiNavigationArrow, PiWarning, PiInfo } from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { translateAppointmentType } from '@/app/(dashboard)/fs-manager/kalender/utils/translate-appointment-type';
import { useCommonTranslation } from '@/hooks/use-translation';

import { TStudent } from 'store/fs-manager/types';
import {
  selectedClassAtom,
  selectedProductAtom,
  setClassAtom,
  setProductAtom,
  SelectedClass,
  SelectedProduct,
} from '@/store/booking';
import { PriceListProductsCategory } from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import {
  useAvailableLessonTypes,
  groupLessonTypesByCategory,
  AvailableLessonType,
} from '@/hooks/api/booking';
import { staggerContainer, cardVariants } from '../animations';

// ============================================================================
// Types
// ============================================================================

interface LessonTypeStepProps {
  student: TStudent;
}

// ============================================================================
// Category Configuration
// ============================================================================

const CATEGORY_CONFIG: Record<
  string,
  { icon: React.ElementType; label: string; color: string }
> = {
  [PriceListProductsCategory.PRACTICE]: {
    icon: PiCar,
    label: 'categories.practice',
    color: 'bg-blue-100 text-blue-700',
  },
  [PriceListProductsCategory.SPECIAL_TRIP]: {
    icon: PiNavigationArrow,
    label: 'categories.specialTrip',
    color: 'bg-purple-100 text-purple-700',
  },
  [PriceListProductsCategory.MISSING]: {
    icon: PiWarning,
    label: 'categories.missed',
    color: 'bg-orange-100 text-orange-700',
  },
};

// ============================================================================
// Class Selector
// ============================================================================

interface ClassSelectorProps {
  classes: TStudent['classes'];
  selectedClass: SelectedClass | null;
  onSelect: (cls: SelectedClass) => void;
  isRequired?: boolean;
}

function ClassSelector({
  classes,
  selectedClass,
  onSelect,
  isRequired = false,
}: ClassSelectorProps) {
  const t = useTranslations('booking');

  if (!classes || classes.length === 0) {
    return null;
  }

  // Always show selector if there are multiple classes
  const showSelector = classes.length > 1;

  if (!showSelector) {
    return null;
  }

  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        {t('lessonType.selectClass')}
        {isRequired && !selectedClass && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </h3>
      <div className="flex flex-wrap gap-2">
        {classes.map((cls) => (
          <motion.button
            key={cls.id}
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() =>
              onSelect({
                id: cls.id,
                name: cls.name,
                category: cls.category,
              })
            }
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ease-in-out',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
              selectedClass?.id === cls.id
                ? 'bg-primary dark:text-gray-700'
                : 'border border-gray-200 bg-gray-0 text-gray-700 hover:border-primary'
            )}
          >
            {cls.name}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Product Card
// ============================================================================

interface ProductCardProps {
  product: AvailableLessonType;
  isSelected: boolean;
  onSelect: () => void;
}

function ProductCard({ product, isSelected, onSelect }: ProductCardProps) {
  const t = useTranslations('booking');
  const { t: tCommon } = useCommonTranslation();

  const config = CATEGORY_CONFIG[product.category] || {
    icon: PiCar,
    label: 'categories.other',
    color: 'bg-gray-100 text-gray-700',
  };
  const Icon = config.icon;

  // Price is already resolved from the backend (same as mobile app)
  const price = product.price_per_unit;
  const formattedPrice = new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(price);

  // Translate the product name to the user's locale
  const translatedName = translateAppointmentType(product.name, tCommon);

  return (
    <motion.button
      type="button"
      variants={cardVariants}
      whileTap={{ scale: 0.99 }}
      onClick={onSelect}
      className={cn(
        'relative flex w-full flex-col items-start gap-3 rounded-xl p-4 text-left',
        'transition-all duration-200 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        isSelected
          ? 'border-2 border-primary bg-primary/5'
          : 'border border-gray-200 bg-gray-0 hover:border-primary'
      )}
    >
      <div className="flex w-full items-start justify-between">
        {/* Icon and name */}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              config.color
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{translatedName}</h4>
            <span className={cn('text-xs', config.color.split(' ')[1])}>
              {t(config.label)}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <span className="text-lg font-semibold text-gray-900">
            {formattedPrice}
          </span>
          <span className="block text-xs text-gray-500">
            {t('lessonType.perUnit')}
          </span>
        </div>
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-gray-0"
        >
          ✓
        </motion.div>
      )}
    </motion.button>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function ProductSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-start justify-between rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gray-200" />
            <div>
              <div className="h-5 w-24 rounded bg-gray-200" />
              <div className="mt-1 h-3 w-16 rounded bg-gray-200" />
            </div>
          </div>
          <div className="text-right">
            <div className="h-6 w-16 rounded bg-gray-200" />
            <div className="mt-1 h-3 w-12 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Select Class Prompt
// ============================================================================

function SelectClassPrompt() {
  const t = useTranslations('booking');

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
        <PiInfo className="h-6 w-6 text-gray-500" />
      </div>
      <p className="text-sm font-medium text-gray-700">
        {t('lessonType.selectClassFirst')}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {t('lessonType.selectClassFirstHint')}
      </p>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function LessonTypeStep({ student }: LessonTypeStepProps) {
  const t = useTranslations('booking');

  // Atoms
  const [selectedClass] = useAtom(selectedClassAtom);
  const [selectedProduct] = useAtom(selectedProductAtom);
  const setClass = useSetAtom(setClassAtom);
  const setProduct = useSetAtom(setProductAtom);

  // Auto-select class if student has only one
  useEffect(() => {
    if (student.classes && student.classes.length === 1 && !selectedClass) {
      const cls = student.classes[0];
      setClass({
        id: cls.id,
        name: cls.name,
        category: cls.category,
      });
    }
  }, [student.classes, selectedClass, setClass]);

  // Determine if class selection is required
  const hasMultipleClasses = (student.classes?.length ?? 0) > 1;
  const needsClassSelection = hasMultipleClasses && !selectedClass;

  // Fetch lesson types with prices already resolved (same approach as mobile app)
  const { lessonTypes, isLoading } = useAvailableLessonTypes(
    student.id,
    selectedClass?.id,
    { enabled: !!selectedClass }
  );

  // Group lesson types by category
  const groupedProducts = useMemo(() => {
    return groupLessonTypesByCategory(lessonTypes);
  }, [lessonTypes]);

  // Handle product selection
  const handleProductSelect = (product: AvailableLessonType) => {
    const selectedProductData: SelectedProduct = {
      id: product.id,
      name: product.name,
      category: product.category as PriceListProductsCategory,
      pricePerUnit: product.price_per_unit,
      unitDurationMins: 45, // Default unit duration - can be made configurable
    };
    setProduct(selectedProductData);
  };

  return (
    <SimpleBar className="h-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('lessonType.title')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t('lessonType.subtitle')}
          </p>
        </div>

        {/* Class selector - always show if multiple classes */}
        <ClassSelector
          classes={student.classes}
          selectedClass={selectedClass}
          onSelect={setClass}
          isRequired={hasMultipleClasses}
        />

        {/* Products - only show after class selection */}
        {needsClassSelection ? (
          <SelectClassPrompt />
        ) : isLoading ? (
          <ProductSkeleton />
        ) : lessonTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
              <PiWarning className="h-6 w-6 text-orange-600" />
            </div>
            <p className="text-sm font-medium text-gray-700">
              {t('lessonType.noLessonTypesAvailable')}
            </p>
            <p className="mt-1 max-w-xs text-xs text-gray-500">
              {t('lessonType.noLessonTypesHint')}
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-6"
          >
            {Object.entries(groupedProducts).map(([category, products]) => {
              const config = CATEGORY_CONFIG[category];
              if (!config) return null;

              return (
                <div key={category}>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
                    {React.createElement(config.icon, {
                      className: 'h-4 w-4',
                    })}
                    {t(config.label)}
                  </h3>
                  <div className="space-y-2">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isSelected={selectedProduct?.id === product.id}
                        onSelect={() => handleProductSelect(product)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>
    </SimpleBar>
  );
}
