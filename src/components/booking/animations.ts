/**
 * Booking Wizard Animation Utilities
 *
 * Standardized animation configurations for smooth, native-feeling transitions.
 * Uses Framer Motion for React-based animations.
 */

import { Variants, Transition } from 'framer-motion';

// ============================================================================
// Transitions
// ============================================================================

/**
 * Standard ease-out transition
 */
export const easeOut: Transition = {
  type: 'tween',
  ease: 'easeOut',
  duration: 0.3,
};

/**
 * Spring transition for bouncy feel
 */
export const spring: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

/**
 * Gentle spring for larger movements
 */
export const gentleSpring: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 25,
};

/**
 * Quick transition for micro-interactions
 */
export const quick: Transition = {
  type: 'tween',
  ease: 'easeOut',
  duration: 0.15,
};

// ============================================================================
// Step Transitions
// ============================================================================

/**
 * Slide animation for step transitions
 * @param direction - 'forward' (slide left) or 'backward' (slide right)
 */
export const getStepVariants = (
  direction: 'forward' | 'backward'
): Variants => ({
  initial: {
    opacity: 0,
    x: direction === 'forward' ? 30 : -30,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: gentleSpring,
  },
  exit: {
    opacity: 0,
    x: direction === 'forward' ? -30 : 30,
    transition: { ...easeOut, duration: 0.2 },
  },
});

/**
 * Simple fade animation for content changes
 */
export const fadeVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: easeOut },
  exit: { opacity: 0, transition: { ...easeOut, duration: 0.15 } },
};

/**
 * Slide up animation for modal-like content
 */
export const slideUpVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: gentleSpring },
  exit: { opacity: 0, y: 10, transition: easeOut },
};

// ============================================================================
// Card Animations
// ============================================================================

/**
 * Staggered container for lists of cards
 */
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
};

/**
 * Individual card entrance animation
 */
export const cardVariants: Variants = {
  initial: {
    opacity: 0,
    y: 15,
    scale: 0.98,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: gentleSpring,
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.98,
    transition: easeOut,
  },
};

/**
 * Card selection animation
 */
export const cardSelectionVariants: Variants = {
  unselected: {
    scale: 1,
    borderColor: 'transparent',
  },
  selected: {
    scale: 1.02,
    transition: spring,
  },
};

/**
 * Press/tap animation for interactive cards
 */
export const pressAnimation = {
  whileTap: { scale: 0.98 },
  whileHover: { scale: 1.01 },
  transition: quick,
};

// ============================================================================
// Calendar Animations
// ============================================================================

/**
 * Calendar strip scroll indicator fade
 */
export const scrollIndicatorVariants: Variants = {
  hidden: { opacity: 0, pointerEvents: 'none' as const },
  visible: { opacity: 1, pointerEvents: 'auto' as const },
};

/**
 * Day cell animation for calendar strip
 */
export const dayCellVariants: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: spring },
  selected: { opacity: 1, scale: 1.05, transition: spring },
  tap: { scale: 0.95 },
};

/**
 * Month transition animation
 */
export const monthTransitionVariants = (direction: 1 | -1): Variants => ({
  initial: { opacity: 0, x: 50 * direction },
  animate: { opacity: 1, x: 0, transition: gentleSpring },
  exit: { opacity: 0, x: -50 * direction, transition: easeOut },
});

// ============================================================================
// Time Slot Animations
// ============================================================================

/**
 * Time slot grid container
 */
export const slotGridVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.02,
      delayChildren: 0.05,
    },
  },
};

/**
 * Individual time slot animation
 */
export const slotVariants: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: spring },
  selected: {
    opacity: 1,
    scale: 1.02,
    transition: spring,
  },
  disabled: {
    opacity: 0.5,
    scale: 1,
  },
  tap: { scale: 0.96 },
};

/**
 * Multi-slot selection animation
 */
export const multiSlotVariants: Variants = {
  connected: {
    borderRadius: 0,
    transition: quick,
  },
  start: {
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    transition: quick,
  },
  end: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    transition: quick,
  },
  single: {
    borderRadius: 8,
    transition: quick,
  },
};

// ============================================================================
// Progress Indicator Animations
// ============================================================================

/**
 * Progress bar fill animation
 */
export const progressFillVariants: Variants = {
  initial: { width: '0%' },
  animate: (progress: number) => ({
    width: `${progress}%`,
    transition: { ...gentleSpring, duration: 0.5 },
  }),
};

/**
 * Step indicator dot animation
 * Note: Colors are handled by Tailwind classes, not Framer Motion
 * (CSS variables can't be animated by Framer Motion)
 */
export const stepDotVariants: Variants = {
  inactive: { scale: 1 },
  active: {
    scale: 1.1,
    transition: spring,
  },
  completed: {
    scale: 1,
    transition: easeOut,
  },
};

/**
 * Step connector line animation
 */
export const stepConnectorVariants: Variants = {
  inactive: { scaleX: 0 },
  active: { scaleX: 1, transition: { ...easeOut, duration: 0.4 } },
};

// ============================================================================
// Success Animation
// ============================================================================

/**
 * Success checkmark animation
 */
export const checkmarkVariants: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.5, ease: 'easeOut' },
      opacity: { duration: 0.2 },
    },
  },
};

/**
 * Success circle animation
 */
export const successCircleVariants: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      ...spring,
      delay: 0.1,
    },
  },
};

/**
 * Confetti burst animation
 */
export const confettiVariants: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: (i: number) => ({
    scale: [0, 1.5, 0],
    opacity: [0, 1, 0],
    x: Math.cos((i * Math.PI) / 6) * 50,
    y: Math.sin((i * Math.PI) / 6) * 50,
    transition: {
      duration: 0.8,
      delay: 0.3,
      ease: 'easeOut',
    },
  }),
};

// ============================================================================
// Loading Animations
// ============================================================================

/**
 * Skeleton pulse animation
 */
export const skeletonVariants: Variants = {
  initial: { opacity: 0.5 },
  animate: {
    opacity: [0.5, 0.8, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

/**
 * Spinner rotation animation
 */
export const spinnerVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Generate stagger delay for items
 * @param index - Item index
 * @param baseDelay - Base delay in seconds
 * @param increment - Delay increment per item
 */
export function getStaggerDelay(
  index: number,
  baseDelay: number = 0.1,
  increment: number = 0.05
): number {
  return baseDelay + index * increment;
}

/**
 * Create custom card variants with selection color
 * @param selectedColor - CSS color for selected state
 */
export function createCardSelectionVariants(selectedColor: string): Variants {
  return {
    unselected: {
      scale: 1,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    },
    selected: {
      scale: 1.02,
      boxShadow: `0 4px 12px ${selectedColor}40`,
      transition: spring,
    },
  };
}
