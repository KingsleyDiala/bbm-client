/**
 * Price Calculation Hook
 *
 * Calculates the price for a booking based on:
 * - Selected product/lesson type
 * - Number of units (lessons)
 * - Student's price list
 * - Class (main vs additional class pricing)
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { TStudent } from 'store/fs-manager/types';
import {
  priceListProductData,
  TPriceListEntryType,
} from '@/data/api/helper/fahrschule/finSuite/price-list-products';
import {
  bookingQueryKeys,
  PriceBreakdown,
  SelectedProduct,
} from '@/store/booking';

// ============================================================================
// Types
// ============================================================================

interface UsePriceCalculationOptions {
  /** Enable/disable the calculation */
  enabled?: boolean;
}

interface UsePriceCalculationResult {
  /** Calculated price breakdown */
  priceBreakdown: PriceBreakdown | null;
  /** Price per unit */
  pricePerUnit: number;
  /** Total price */
  totalPrice: number;
  /** Whether calculation is loading */
  isLoading: boolean;
  /** Error if any */
  error: Error | null;
  /** Formatted price string (e.g., "45,00 €") */
  formattedTotal: string;
  /** Formatted price per unit (e.g., "45,00 € / Einheit") */
  formattedPerUnit: string;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format price as Euro string
 */
function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

/**
 * Get the price for a product from the student's price list
 */
function getPriceFromProduct(
  product: TPriceListEntryType,
  _classId?: string,
  _student?: TStudent | null
): number {
  // Try to find matching price list item
  if (product.price_list_items && product.price_list_items.length > 0) {
    const priceItem = product.price_list_items[0];

    // Check if student's class is an additional class (for different pricing)
    // For now, use main_class_price as default
    return priceItem.main_class_price ?? 0;
  }

  return 0;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Calculate price for a booking
 *
 * @param productId - The selected product/lesson type ID
 * @param units - Number of units (lessons)
 * @param student - Student data (for price list reference)
 * @param classId - Selected class ID
 * @param options - Query options
 * @returns Price calculation result
 *
 * @example
 * ```tsx
 * const { priceBreakdown, formattedTotal } = usePriceCalculation(
 *   selectedProduct?.id,
 *   units,
 *   student,
 *   classId
 * );
 *
 * // Display: "Gesamt: 90,00 €"
 * ```
 */
export function usePriceCalculation(
  productId: string | undefined,
  units: number = 1,
  student?: TStudent | null,
  classId?: string,
  options: UsePriceCalculationOptions = {}
): UsePriceCalculationResult {
  const t = useTranslations('booking');

  // Fetch product details to get pricing info
  const productQuery = useQuery<TPriceListEntryType>({
    queryKey: bookingQueryKeys.priceCalculation(
      productId || '',
      units,
      classId
    ),
    queryFn: async () => {
      if (!productId) {
        throw new Error('Product ID is required');
      }

      // Fetch the specific product
      const response = await priceListProductData.getOne(productId);
      return response.data;
    },
    enabled: options.enabled !== false && !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes (prices don't change often)
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Calculate prices
  const calculation = useMemo(() => {
    if (!productQuery.data) {
      return {
        pricePerUnit: 0,
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0,
      };
    }

    const pricePerUnit = getPriceFromProduct(
      productQuery.data,
      classId,
      student
    );
    const subtotal = pricePerUnit * units;

    // TODO: Add discount calculation based on student's coupons/benefits
    const discount = 0;

    // Tax is typically included in German prices
    const tax = 0;

    const total = subtotal - discount;

    return {
      pricePerUnit,
      subtotal,
      discount,
      tax,
      total,
    };
  }, [productQuery.data, units, classId, student]);

  const priceBreakdown: PriceBreakdown | null = productQuery.data
    ? {
        pricePerUnit: calculation.pricePerUnit,
        units,
        subtotal: calculation.subtotal,
        discount: calculation.discount,
        tax: calculation.tax,
        total: calculation.total,
        taxIncluded: true, // German prices include tax
      }
    : null;

  return {
    priceBreakdown,
    pricePerUnit: calculation.pricePerUnit,
    totalPrice: calculation.total,
    isLoading: productQuery.isLoading,
    error: productQuery.error as Error | null,
    formattedTotal: formatEuro(calculation.total),
    formattedPerUnit: `${formatEuro(calculation.pricePerUnit)} / ${t(
      'price.perUnit'
    )}`,
  };
}

/**
 * Hook to calculate price from a SelectedProduct directly
 * (when product data is already available from atom)
 */
export function usePriceFromProduct(
  product: SelectedProduct | null,
  units: number = 1
): {
  priceBreakdown: PriceBreakdown | null;
  totalPrice: number;
  formattedTotal: string;
} {
  return useMemo(() => {
    if (!product) {
      return {
        priceBreakdown: null,
        totalPrice: 0,
        formattedTotal: formatEuro(0),
      };
    }

    const pricePerUnit = product.pricePerUnit;
    const subtotal = pricePerUnit * units;
    const discount = 0;
    const tax = 0;
    const total = subtotal - discount;

    const priceBreakdown: PriceBreakdown = {
      pricePerUnit,
      units,
      subtotal,
      discount,
      tax,
      total,
      taxIncluded: true,
    };

    return {
      priceBreakdown,
      totalPrice: total,
      formattedTotal: formatEuro(total),
    };
  }, [product, units]);
}

export default usePriceCalculation;
