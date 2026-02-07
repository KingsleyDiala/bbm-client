'use client';

/**
 * FeedbackModal - Reusable Feedback Alert Modal
 *
 * A flexible modal component for displaying feedback messages to users.
 * Supports different types: error, warning, info, success, and notice.
 * Designed to work with the modal stack pattern.
 *
 * @example
 * // Basic error usage
 * <FeedbackModalContent
 *   type="error"
 *   message="Something went wrong"
 *   onClose={() => closeModal()}
 * />
 *
 * @example
 * // Success with custom title and button
 * <FeedbackModalContent
 *   type="success"
 *   title="Payment Successful"
 *   message="Your payment has been processed"
 *   primaryButtonText="View Receipt"
 *   onPrimaryClick={() => viewReceipt()}
 *   onClose={() => closeModal()}
 * />
 *
 * @example
 * // Warning with confirm/cancel pattern
 * <FeedbackModalContent
 *   type="warning"
 *   title="Delete Item?"
 *   message="This action cannot be undone"
 *   primaryButtonText="Delete"
 *   secondaryButtonText="Cancel"
 *   onPrimaryClick={() => handleDelete()}
 *   onSecondaryClick={() => closeModal()}
 *   onClose={() => closeModal()}
 * />
 */

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  PiWarningCircle,
  PiCheckCircle,
  PiInfo,
  PiWarning,
  PiBell,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

// ============================================================================
// Types
// ============================================================================

export type FeedbackType = 'error' | 'warning' | 'info' | 'success' | 'notice';

export interface FeedbackModalContentProps {
  /** Type of feedback - determines icon and color scheme */
  type: FeedbackType;
  /** Message to display */
  message: string;
  /** Optional custom title (defaults based on type) */
  title?: string;
  /** Close callback - called when modal should close */
  onClose: () => void;
  /** Primary button text (defaults to "Understood" / "OK") */
  primaryButtonText?: string;
  /** Primary button click handler (defaults to onClose) */
  onPrimaryClick?: () => void;
  /** Optional secondary button text (shows cancel/secondary action) */
  secondaryButtonText?: string;
  /** Secondary button click handler */
  onSecondaryClick?: () => void;
  /** Custom icon to override the default */
  icon?: React.ReactNode;
  /** Whether the primary button should show loading state */
  isLoading?: boolean;
  /** Additional className for the container */
  className?: string;
}

// ============================================================================
// Configuration
// ============================================================================

const typeConfig: Record<
  FeedbackType,
  {
    icon: React.ComponentType<{ className?: string }>;
    iconBgClass: string;
    iconClass: string;
    primaryButtonColor: 'primary' | 'danger' | 'secondary';
  }
> = {
  error: {
    icon: PiWarningCircle,
    iconBgClass: 'bg-red-100',
    iconClass: 'text-red-600',
    primaryButtonColor: 'primary',
  },
  warning: {
    icon: PiWarning,
    iconBgClass: 'bg-amber-100',
    iconClass: 'text-amber-600',
    primaryButtonColor: 'primary',
  },
  info: {
    icon: PiInfo,
    iconBgClass: 'bg-blue-100',
    iconClass: 'text-blue-600',
    primaryButtonColor: 'primary',
  },
  success: {
    icon: PiCheckCircle,
    iconBgClass: 'bg-green-100',
    iconClass: 'text-green-600',
    primaryButtonColor: 'primary',
  },
  notice: {
    icon: PiBell,
    iconBgClass: 'bg-gray-100',
    iconClass: 'text-gray-600',
    primaryButtonColor: 'primary',
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Content for the feedback modal.
 * This component is rendered inside the modal stack.
 */
export function FeedbackModalContent({
  type,
  message,
  title,
  onClose,
  primaryButtonText,
  onPrimaryClick,
  secondaryButtonText,
  onSecondaryClick,
  icon,
  isLoading = false,
  className,
}: FeedbackModalContentProps) {
  const config = typeConfig[type];
  const IconComponent = config.icon;

  // Handle primary button click
  const handlePrimaryClick = () => {
    if (onPrimaryClick) {
      onPrimaryClick();
    } else {
      onClose();
    }
  };

  // Handle secondary button click
  const handleSecondaryClick = () => {
    if (onSecondaryClick) {
      onSecondaryClick();
    } else {
      onClose();
    }
  };

  return (
    <div className={cn('flex flex-col items-center pt-4', className)}>
      {/* Icon */}
      <div
        className={cn(
          'flex h-16 w-16 items-center justify-center rounded-full',
          config.iconBgClass
        )}
      >
        {icon || <IconComponent className={cn('h-8 w-8', config.iconClass)} />}
      </div>

      {/* Title */}
      {title && (
        <h3 className="mt-4 text-center text-lg font-semibold text-gray-1000">
          {title}
        </h3>
      )}

      {/* Message */}
      <div
        className={cn(
          'max-h-[300px] w-full overflow-y-auto text-center text-gray-600',
          title ? 'mt-2' : 'mt-4'
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message}</p>
      </div>

      {/* Action buttons */}
      <div
        className={cn('mt-6 w-full', secondaryButtonText ? 'flex gap-3' : '')}
      >
        {secondaryButtonText && (
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleSecondaryClick}
            disabled={isLoading}
          >
            {secondaryButtonText}
          </Button>
        )}
        <Button
          variant="solid"
          color={config.primaryButtonColor}
          className={secondaryButtonText ? 'flex-1' : 'w-full'}
          onClick={handlePrimaryClick}
          isLoading={isLoading}
        >
          {primaryButtonText || 'OK'}
        </Button>
      </div>
    </div>
  );
}

export default FeedbackModalContent;
