import { useInvoicePdf } from '@/hooks/api/use-invoice-pdf';
import ApiError from '../ui/api-error';
import { LoadingSpinner } from '../ui/file-upload/upload-zone';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { Button } from 'rizzui';
import { BenefactorDetailsView } from '@/app/(dashboard)/fs-manager/kostentraeger/details';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { TStudent } from 'store/fs-manager/types';
import { StudentDetailsView } from '@/app/(dashboard)/fs-manager/fahrschueler/details';

const Footer: React.FC<{ benefactor?: TBenefactor; student?: TStudent }> = (
  props
) => {
  const { openModal, closeModal } = useCustomModal();
  return (
    <div className="mt-3 flex w-full items-center justify-end gap-3">
      <Button
        variant="outline"
        onClick={() =>
          props.benefactor
            ? openModal({
                view: (
                  <BenefactorDetailsView
                    onClose={closeModal}
                    benefactor={props.benefactor}
                  />
                ),
                size: '5xl',
                className: 'max-w-[1900px] dark:bg-gray-30',
                isDismissible: false,
              })
            : props.student
            ? openModal({
                view: (
                  <StudentDetailsView
                    onClose={closeModal}
                    student={props.student}
                  />
                ),
                size: '5xl',
                className: 'max-w-[1900px] dark:bg-gray-30',
                isDismissible: false,
              })
            : closeModal()
        }
      >
        Schließen
      </Button>
    </div>
  );
};

const InvoicePdfModal: React.FC<{
  id: string;
  benefactor?: TBenefactor;
  student?: TStudent;
}> = ({ id, ...props }) => {
  const {
    data: arrayBuffer,
    isLoading,
    isError,
    error,
    refetch,
  } = useInvoicePdf(id);

  if (isLoading) {
    return (
      <div className="flex min-h-[900px] w-full flex-col items-center justify-center">
        <LoadingSpinner width={100} height={100} label="Lade PDF..." />
      </div>
    );
  }

  if (isError || !arrayBuffer) {
    return (
      <>
        <ApiError
          error={error as any}
          className="h-full min-h-[600px] w-full"
          retry={refetch}
        />
        <Footer benefactor={props.benefactor} />
      </>
    );
  }

  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  const pdfUrl = URL.createObjectURL(blob);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="flex w-full flex-col items-center">
        <h3 className="mb-4 text-lg font-semibold">Rechnung PDF Vorschau</h3>
        <iframe
          src={pdfUrl}
          title="Rechnung PDF"
          width="100%"
          height="1000px"
          style={{ border: 'none' }}
        />
      </div>
      <Footer benefactor={props.benefactor} student={props.student} />
    </div>
  );
};

export default InvoicePdfModal;
