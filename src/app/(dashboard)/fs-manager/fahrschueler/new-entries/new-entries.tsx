import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import NewStudentEntryView from '../details/new-entry/view';
import ExamView from './exams';
import DriveView from './drive';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';

interface StudentEntriesProps {
  children: React.ReactNode;
}

const StudentEntries: React.FC<StudentEntriesProps> = ({ children }) => {
  const searchParams = useSearchParams();

  const [isOpen, setIsOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const { openModal, closeModal } = useCustomModal();

  React.useEffect(() => {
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

  React.useEffect(() => {
    switch (activeKey) {
      case 'newStudentEntry':
        openModal({
          view: <NewStudentEntryView closeModal={closeModal} />,
          size: '4xl',
          noPadding: true,
        });
      case 'newTestEntry':
        openModal({
          view: <ExamView closeModal={closeModal} />,
          size: '5xl',
          noPadding: true,
        });
      case 'newDriveEntry':
        openModal({
          view: <DriveView closeModal={closeModal} />,
          size: '5xl',
          noPadding: true,
        });
      default:
        null;
    }
  }, [activeKey, isOpen]);

  return <>{children}</>;
};

export default StudentEntries;
