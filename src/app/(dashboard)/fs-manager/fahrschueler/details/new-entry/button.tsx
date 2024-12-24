'use client';

import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { useRouter, useSearchParams } from 'next/navigation';
import View from './view';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({}: RoleCardProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    if (searchParams.get('newStudentEntry')) {
      // Open the modal with the student data
      setOpen(true);
    } else setOpen(false);
  }, [searchParams.get('newStudentEntry')]);

  const addQuery = () => {
    const currentParams = new URLSearchParams(searchParams.toString()); // Get current query parameters
    currentParams.set('newStudentEntry', 'true'); // Add or update a query parameter

    router.push(`?${currentParams.toString()}`); // Navigate to the updated URL
  };

  return (
    <>
      <Button
        className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
        title="Neuer Eintrag"
        variant="solid"
        onClick={addQuery}
      >
        <PiPlusBold strokeWidth="2" className="mr-2 h-4 w-6" />
        <span>Neuer Eintrag</span>
      </Button>
      <Modal
        isOpen={open}
        onClose={() => router.back()}
        overlayClassName="dark:bg-opacity-20 dark:bg-gray-50 dark:backdrop-blur-sm backdrop-blur-sm"
        containerClassName="dark:bg-gray-100/90 overflow-hidden"
        size="lg"
      >
        <View />
      </Modal>
    </>
  );
}
