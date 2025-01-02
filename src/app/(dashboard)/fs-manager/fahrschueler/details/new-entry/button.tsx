'use client';

import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useAddQuery } from '@/hooks/use-add-query';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({}: RoleCardProps) {
  const { addQuery } = useAddQuery();

  return (
    <>
      <Button
        className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
        title="Neuer Eintrag"
        variant="solid"
        onClick={() =>
          addQuery('newStudentEntry', 'true', { replaceAll: true })
        }
      >
        <PiPlusBold strokeWidth="2" className="mr-2 h-4 w-6" />
        <span>Neuer Eintrag</span>
      </Button>
    </>
  );
}
