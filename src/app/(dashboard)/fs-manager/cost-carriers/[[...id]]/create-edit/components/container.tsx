'use client';

import React, { useEffect } from 'react';
import ModalHeader from '@/components/modal/header';
import ModalFooter from '@/components/modal/footer';
import Body from './body';
import { Form } from '@/components/ui/form';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  createAddBenefactorSchema,
  addBenefactorInput,
} from '@/utils/validators/kostentraeger-schema';
import { SubmitHandler } from 'react-hook-form';
import { BenefactorDefaultValues } from '../../form-default-values';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { getSelectOptions } from '@/utils/format-select-options';
import { camelCaseToUnderscore } from '@/utils/camelcase-to-underscore';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { useCommonTranslation } from '@/hooks/use-translation';
import useBenefactorStore from 'store/fs-manager/benefactors';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import usePaymentMethodStore from 'store/fs-manager/master-data/payment-methods-store';
import { cleanObject } from '@/utils/clean-object';
import { useQueryClient } from '@tanstack/react-query';

interface ContainerProps {
  benefactor?: TBenefactor | undefined | null;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
};

interface FormUtils {
  branchOption: SelectOption[];
  paymentOption: SelectOption[];
}

const BenefactorContainerView: React.FC<ContainerProps> = ({
  benefactor,
  ...props
}) => {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { showError } = useFeedbackModal();

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    branchOption: [],
    paymentOption: [],
  });

  // Instantiate functions
  const router = useRouter();
  const benefactorStore = useBenefactorStore();
  const paymentMethodStore = usePaymentMethodStore();
  const branchStore = useBranchStore();
  const queryClient = useQueryClient();
  // Onsubmit function
  const onSubmit: SubmitHandler<addBenefactorInput> = async (data) => {
    setIsLoading(true);
    try {
      // Check if benefactor exists and create or update accordingly
      if (!benefactor) {
        const response = await benefactorApi.create(cleanObject(data));
        benefactorStore.addBenefactor(response.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.costCarriers.index);
        toast.success(t('operations.benefactor.createSuccess'));
      } else {
        const response = await benefactorApi.update(
          cleanObject(data),
          benefactor.id
        );
        benefactorStore.updateBenefactor(response.data);
        // Invalidate the benefactor query to refresh the details view
        await queryClient.invalidateQueries({
          queryKey: ['benefactor', benefactor.id],
        });
        toast.success(t('operations.benefactor.updateSuccess'));
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.costCarriers.index);
      }
    } catch (error: any) {
      console.error(error);
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('operations.benefactor.createError'),
        { title: t('error') }
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch form utility data
  async function fetchFormData() {
    benefactorStore.setIsBenefactorLoading(true);
    try {
      // API call
      const branchResponse = await branchApi.getAll();
      const paymentMethodResponse = await paymentMethodApi.getAll();

      // Convert response to option structure
      setFormUtils({
        paymentOption: getSelectOptions(
          paymentMethodResponse.data,
          'name',
          'id'
        ),
        branchOption: getSelectOptions(branchResponse.data, 'name', 'id'),
      });

      // Store data respectively
      branchStore.setBranches(branchResponse.data);
      paymentMethodStore.setPaymentMethods(paymentMethodResponse.data);
    } catch (error) {
      benefactorStore.setBenefactorError(error as string);
      setFormUtils(undefined);
    } finally {
      benefactorStore.setIsBenefactorLoading(false);
    }
  }

  // Get required form utility data
  useEffect(() => {
    if (
      !paymentMethodStore.paymentMethods.length ||
      !branchStore.branches.length
    ) {
      fetchFormData();
    } else {
      setFormUtils({
        paymentOption: getSelectOptions(
          paymentMethodStore.paymentMethods,
          'name',
          'id'
        ),
        branchOption: getSelectOptions(branchStore.branches, 'name', 'id'),
      });
    }
  }, []);

  const EditBenefactor = camelCaseToUnderscore({ ...benefactor } as any);

  return (
    <Form<addBenefactorInput>
      validationSchema={createAddBenefactorSchema(tForm)}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={BenefactorDefaultValues(EditBenefactor)}
    >
      {({
        register,
        control,
        trigger,
        formState: { errors, isSubmitting, isDirty, isValid },
      }) => {
        const isDisabled = Boolean(isDirty && isValid);
        return (
          <div className="flex max-h-[85vh] flex-col overflow-hidden">
            <ModalHeader
              heading={
                !benefactor
                  ? t('operations.benefactor.create')
                  : t('operations.benefactor.edit')
              }
            />
            <Body
              utils={formUtils}
              register={register}
              control={control}
              errors={errors}
              trigger={trigger}
            />
            <ModalFooter
              onClose={props.onClose}
              isLoading={isLoading || isSubmitting}
              isDisabled={!isDisabled}
            />
          </div>
        );
      }}
    </Form>
  );
};

export default BenefactorContainerView;
