'use client';

import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useParams } from 'next/navigation';

export default function Footer() {
  const param = useParams();
  const router = useRouter();
  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant='outline'
          onClick={() =>
            router.push(routes.fsManager.fahrschueler.update(param.id[0]))
          }
          className={cn('dark:bg-gray-300 dark:text-gray-800')}
        >
          Bearbeiten
        </Button>
        <Button
          onClick={() => router.push(routes.fsManager.fahrschueler.index)}
        >
          Schließen
        </Button>
      </div>
    </div>
  );
}
