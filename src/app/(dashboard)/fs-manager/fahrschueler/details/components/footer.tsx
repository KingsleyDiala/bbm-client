'use client';

import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';

interface FooterProps {
  save?: () => void;
  closeModal?: () => void;
  studentId: string;
};

export default function Footer({ studentId }: FooterProps) {
  const router = useRouter();
  return (
    <div className="overflow-hidden flex justify-end items-center border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0 h-[70px]">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button onClick={() => router.push(routes.fsManager.fahrschueler.edit(studentId))} className={cn('dark:bg-gray-300 dark:text-gray-800')}>
          Edit
        </Button>
        <Button  onClick={() => router.push(routes.fsManager.fahrschueler.dashboard)}>
          Close
        </Button>
      </div>
    </div>
  );
};