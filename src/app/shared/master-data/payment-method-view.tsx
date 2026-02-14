'use client';

import { useEffect } from 'react';
import cn from '@/utils/class-names';
import { Title, Text } from '@/components/ui/text';
import { SlPaypal } from 'react-icons/sl';
import { FaCashRegister } from 'react-icons/fa';
import { BsBank, BsCreditCard } from 'react-icons/bs';
import { FaFileInvoiceDollar } from 'react-icons/fa6';
import usePaymentMethodStore from 'store/fs-manager/master-data/payment-methods-store';
import { RiMoneyEuroCircleFill } from 'react-icons/ri';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import SwitchComponent from '@/components/ui/switch-component';
import { EmptyProductBoxIcon } from 'rizzui';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { QUERY_KEYS } from '@/config/query-config';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function PaymentMethodView() {
  const store = usePaymentMethodStore();
  const data = store.paymentMethods;
  const { canUpdate } = useEntityPermissions('paymentMethods');
  const { showError } = useFeedbackModal();

  // Fetch payment methods
  const paymentMethods = useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_METHODS],
    queryFn: paymentMethodApi.getAll,
  });

  // Update store when payment methods data is fetched
  useEffect(() => {
    if (paymentMethods.data) {
      store.setPaymentMethods(paymentMethods.data.data);
    }
  }, [paymentMethods.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Show error toast when fetch fails
  useEffect(() => {
    if (paymentMethods.isError) {
      showError('Fehler beim Laden von Daten.', { title: 'Fehler' });
    }
  }, [paymentMethods.isError, showError]);

  // Use to make api post request to crate new class
  const mutate = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      paymentMethodApi.update(id, data),
  });

  const handleSwitch = async (id: string, data: { is_active: boolean }) => {
    try {
      const res = await mutate.mutateAsync({ id, data });
      store.updatePaymentMethod(res.data);
      toast.success(
        <Text as="b" className="font-semibold">
          Zahlungsmethode erfolgreich aktualisiert!
        </Text>
      );
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Fehler beim Aktualisieren der Zahlungsmethode! Erneut versuchen';
      showError(errorMessage, { title: 'Fehler' });
    }
  };

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        title="Zahlungsmethode"
        description="Wähl bitte die Zahlungsmethoden aus, die unterstützt werden sollen."
      />
      <div className="flex flex-col">
        {paymentMethods.isPending ? (
          <LoadingSpinner label="Loading data..." />
        ) : paymentMethods.isError ? (
          <div className="flex min-h-full flex-col items-center justify-center gap-5">
            <EmptyProductBoxIcon />
            <Text className=" text-sm text-gray-500 transition-colors">
              Fehler beim Laden von Zahlungsmitteln! Erneut versuchen
            </Text>
          </div>
        ) : (
          data.map((method) => (
            <div
              key={`payment_method-${method.id}`}
              className="col-span-2 my-3 flex gap-3 rounded-lg border border-gray-200 p-6 sm:my-4"
            >
              <div className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden">
                {getIcons(method.name)}
              </div>
              <div className="flex flex-grow flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Title as="h3" className="mb-1 text-base font-semibold">
                    {method.name}
                  </Title>
                  <Text className=" text-sm text-gray-500 transition-colors">
                    {method.description}
                  </Text>
                </div>
              </div>
              <SwitchComponent
                onValueChange={(value) =>
                  handleSwitch(method.id, { is_active: value })
                }
                defaultSelected={method.is_active}
                isDisabled={!canUpdate}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function HorizontalFormBlockWrapper({
  title,
  titleClassName,
  description,
  children,
  className,
}: React.PropsWithChildren<{
  title: React.ReactNode;
  description?: React.ReactNode;
  titleClassName?: string;
  className?: string;
}>) {
  return (
    <div
      className={cn(
        'pb-3 pt-9 @2xl:grid @2xl:grid-cols-6 @2xl:pt-11',
        className
      )}
    >
      <div className="col-span-2 mb-6 @5xl:mb-0">
        <Title as="h6" className={cn('text-xl font-semibold', titleClassName)}>
          {title}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">{description}</Text>
      </div>
      <div className="col-span-4">{children}</div>
    </div>
  );
}

const getIcons = (name: string) => {
  switch (name?.toLowerCase()) {
    case 'paypal':
      return <SlPaypal className="h-6 w-6" />;
    case 'bargeld (kasse)':
      return <FaCashRegister className="h-6 w-6" />;
    case 'banküberweisung':
      return <BsBank className="h-6 w-6" />;
    case 'karte (kasse)':
      return <BsCreditCard className="h-6 w-6" />;
    case 'kreditkarte':
      return <BsCreditCard className="h-6 w-6" />;
    case 'Rechnung':
      return <FaFileInvoiceDollar className="h-6 w-6" />;
    default:
      return <RiMoneyEuroCircleFill className="h-6 w-6" />;
  }
};
