'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useParams } from 'next/navigation';
import { useSafeBack } from '@/hooks/use-safe-back';
import { TStudent } from 'store/fs-manager/types';

export default function Footer(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  const param = useParams();
  const router = useRouter();
  const safeBack = useSafeBack();

  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          Schließen
        </Button>

        <Button
          variant="flat"
          onClick={() =>
            router.push(routes.fsManager.fahrschueler.update(param.id[0]))
          }
        >
          Bearbeiten
        </Button>
      </div>
    </div>
  );
}
