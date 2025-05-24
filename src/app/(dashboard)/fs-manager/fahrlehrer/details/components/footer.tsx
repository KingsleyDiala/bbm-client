'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import ModalButton from '@/app/shared/modal-button';
import { LuPencil } from 'react-icons/lu';
import CreateUpdateInstructorView from '../../create-edit/components/container';
import { MdClose } from 'react-icons/md';

export default function Footer(props: { onClose?: VoidFunction }) {
  const router = useRouter();
  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="flat"
          onClick={() =>
            props.onClose
              ? props.onClose()
              : router.push(routes.fsManager.fahrlehrer.index)
          }
        >
          <MdClose className="me-1.5 mr-1 text-[1.2rem] " />
          Schließen
        </Button>

        <ModalButton
          title="FBearbeiten"
          label="Bearbeiten"
          customSize="1600px"
          icon={<LuPencil className="me-1.5 " />}
          color="primary"
          view={<CreateUpdateInstructorView onClose={props.onClose} />}
        />
      </div>
    </div>
  );
}
