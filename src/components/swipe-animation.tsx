import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SwipeAnimationProps {
  items: React.ReactNode[];
}

const SwipeAnimation: React.FC<SwipeAnimationProps> = ({ items }) => {
  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0); // -1 for left, 1 for right

  const handleNext = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrevious = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="absolute h-full w-full"
        >
          {items[index]}
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 transform gap-4">
        <button
          onClick={handlePrevious}
          className="rounded-lg bg-gray-200 px-4 py-2 shadow-md"
        >
          Previous
        </button>
        <button
          onClick={handleNext}
          className="rounded-lg bg-gray-200 px-4 py-2 shadow-md"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default SwipeAnimation;
