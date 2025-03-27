import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import NewStudentEntryView from '../details/new-entry/view';
import ExamView from './exams';
import DriveView from './drive';

interface StudentEntriesProps {
  children: React.ReactNode;
}

const ANIMATION_VARIANTS = {
  enter: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.1, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.1, ease: 'easeIn' },
  },
};

const MODAL_SIZES: Record<
  string,
  'sm' | 'DEFAULT' | 'lg' | 'xl' | 'full' | any
> = {
  newStudentEntry: 'lg',
  newTestEntry: '800px',
  newDriveEntry: '1000px',
};

const StudentEntries: React.FC<StudentEntriesProps> = ({ children }) => {
  const safeBack = useSafeBack();
  const searchParams = useSearchParams();

  const [isOpen, setIsOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const modalSize = useMemo(
    () => MODAL_SIZES[activeKey || ''] || 'DEFAULT',
    [activeKey]
  );

  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries());
    const queryKey = Object.keys(params)[0];
    const queryValue = params[queryKey];

    if (queryValue === 'true') {
      setIsOpen(true);
      setActiveKey(queryKey);
    } else {
      setIsOpen(false);
      setActiveKey(null);
    }
  }, [searchParams]);

  const renderActiveView = useMemo(() => {
    switch (activeKey) {
      case 'newStudentEntry':
        return <NewStudentEntryView />;
      case 'newTestEntry':
        return <ExamView />;
      case 'newDriveEntry':
        return <DriveView />;
      default:
        return null;
    }
  }, [activeKey]);

  return (
    <>
      <AnimatePresence mode="wait">
        {isOpen && renderActiveView && (
          <motion.div
            key={activeKey}
            initial="exit"
            animate="enter"
            exit="exit"
            variants={ANIMATION_VARIANTS}
            className="flex flex-col"
          >
            <Modal
              isOpen={isOpen}
              onClose={safeBack}
              overlayClassName=" dark:bg-gray-50 dark:backdrop-blur-lg bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20"
              containerClassName="dark:bg-gray-100/90 overflow-hidden"
              {...(modalSize.includes('px')
                ? { customSize: modalSize }
                : { size: modalSize })}
            >
              {renderActiveView}
            </Modal>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
};

export default StudentEntries;
