'use client';

/**
 * useFeedbackModal - Hook for displaying feedback modals
 *
 * Provides convenient methods to show different types of feedback modals
 * using the modal stack pattern. Supports error, warning, info, success,
 * and notice feedback types.
 *
 * @example
 * // Basic usage
 * const { showError, showSuccess } = useFeedbackModal();
 *
 * // Show an error
 * showError('Something went wrong');
 *
 * // Show success with custom options
 * showSuccess('Payment processed', {
 *   title: 'Payment Successful',
 *   primaryButtonText: 'View Receipt',
 *   onPrimaryClick: () => viewReceipt(),
 * });
 *
 * // Show warning with confirm/cancel pattern
 * showWarning('This action cannot be undone', {
 *   title: 'Delete Item?',
 *   primaryButtonText: 'Delete',
 *   secondaryButtonText: 'Cancel',
 *   onPrimaryClick: () => handleDelete(),
 * });
 */

import React, { useCallback, useRef } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  FeedbackModalContent,
  FeedbackType,
  FeedbackModalContentProps,
} from '@/components/ui/feedback-modal';

// ============================================================================
// Types
// ============================================================================

export interface FeedbackModalOptions
  extends Omit<FeedbackModalContentProps, 'type' | 'message' | 'onClose'> {
  /** Modal size (default: 'sm') */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Whether the modal can be dismissed by clicking outside (default: true) */
  isDismissible?: boolean;
  /** Whether to show close button (default: false) */
  showCloseButton?: boolean;
}

export interface UseFeedbackModalReturn {
  /** Show an error feedback modal */
  showError: (message: string, options?: FeedbackModalOptions) => void;
  /** Show a warning feedback modal */
  showWarning: (message: string, options?: FeedbackModalOptions) => void;
  /** Show an info feedback modal */
  showInfo: (message: string, options?: FeedbackModalOptions) => void;
  /** Show a success feedback modal */
  showSuccess: (message: string, options?: FeedbackModalOptions) => void;
  /** Show a notice feedback modal */
  showNotice: (message: string, options?: FeedbackModalOptions) => void;
  /** Show a feedback modal with custom type */
  showFeedback: (
    type: FeedbackType,
    message: string,
    options?: FeedbackModalOptions
  ) => void;
  /** Close the current feedback modal */
  closeFeedback: () => void;
}

// ============================================================================
// Hook
// ============================================================================

export function useFeedbackModal(): UseFeedbackModalReturn {
  const { openModal, closeModal } = useStackedModal();
  const isClosingRef = useRef(false);

  // Create the feedback modal with given type and options
  const showFeedback = useCallback(
    (
      type: FeedbackType,
      message: string,
      options: FeedbackModalOptions = {}
    ) => {
      const {
        size = 'sm',
        isDismissible = false,
        showCloseButton = false,
        title,
        primaryButtonText,
        onPrimaryClick,
        secondaryButtonText,
        onSecondaryClick,
        icon,
        isLoading,
        className,
      } = options;

      // Reset closing state
      isClosingRef.current = false;

      // Create close handler that prevents double-closing
      const handleClose = () => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;
        closeModal();
      };

      // Wrap primary click to handle closing
      const wrappedPrimaryClick = onPrimaryClick
        ? () => {
            onPrimaryClick();
            handleClose();
          }
        : undefined;

      // Wrap secondary click to handle closing
      const wrappedSecondaryClick = onSecondaryClick
        ? () => {
            onSecondaryClick();
            handleClose();
          }
        : undefined;

      openModal(
        <FeedbackModalContent
          type={type}
          message={message}
          title={title}
          onClose={handleClose}
          primaryButtonText={primaryButtonText}
          onPrimaryClick={wrappedPrimaryClick}
          secondaryButtonText={secondaryButtonText}
          onSecondaryClick={wrappedSecondaryClick}
          icon={icon}
          isLoading={isLoading}
          className={className}
        />,
        {
          size,
          isDismissible,
          hideCloseButton: !showCloseButton,
          placement: 'center',
          radius: 'lg',
        }
      );
    },
    [openModal, closeModal]
  );

  // Convenience methods for each feedback type
  const showError = useCallback(
    (message: string, options?: FeedbackModalOptions) => {
      showFeedback('error', message, options);
    },
    [showFeedback]
  );

  const showWarning = useCallback(
    (message: string, options?: FeedbackModalOptions) => {
      showFeedback('warning', message, options);
    },
    [showFeedback]
  );

  const showInfo = useCallback(
    (message: string, options?: FeedbackModalOptions) => {
      showFeedback('info', message, options);
    },
    [showFeedback]
  );

  const showSuccess = useCallback(
    (message: string, options?: FeedbackModalOptions) => {
      showFeedback('success', message, options);
    },
    [showFeedback]
  );

  const showNotice = useCallback(
    (message: string, options?: FeedbackModalOptions) => {
      showFeedback('notice', message, options);
    },
    [showFeedback]
  );

  const closeFeedback = useCallback(() => {
    if (!isClosingRef.current) {
      isClosingRef.current = true;
      closeModal();
    }
  }, [closeModal]);

  return {
    showError,
    showWarning,
    showInfo,
    showSuccess,
    showNotice,
    showFeedback,
    closeFeedback,
  };
}

export default useFeedbackModal;
