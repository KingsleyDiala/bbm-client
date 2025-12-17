'use client';

import CreditRulesTable from './credit-rules-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { PiPlusBold } from 'react-icons/pi';
import useCreditRuleStore from 'store/fs-manager/stammdaten/credit-rule-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useQuery } from 'react-query';
import creditRuleApi from '@/data/api/fs-manager/stammdaten/credit-rule-api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTheme } from 'next-themes';
import ModalButton from '../modal-button';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import useClassStore from 'store/fs-manager/stammdaten/class-store';

const CreateUpdateCreditRuleModalView = dynamic(
  () => import('./modal/credit-rules/create-update-credit-rule')
);

export default function CreditRulesView() {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState('');
  const store = useCreditRuleStore();
  const classStore = useClassStore();
  const params = useParams();
  const pathname = usePathname();
  const theme = useTheme();
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  // Fetch classes for dropdowns
  const classes = useQuery(QUERY_KEYS.CLASSES, classApi.getAll, {
    onSuccess: (data) => {
      classStore.setClasses(data.data);
    },
    onError: () => {
      toast.error(tCommon('errors.loadingClasses'));
    },
  });

  // Fetch credit rules
  const creditRules = useQuery(QUERY_KEYS.CREDIT_RULES, creditRuleApi.getAll, {
    onSuccess: (response) => {
      store.setCreditRules(response.data.data);
    },
    onError: () => {
      toast.error(t('creditRules.errors.loading'));
    },
  });

  // Update id when params change
  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  // Check route and set modal states
  useEffect(() => {
    if (pathname === routes.fsManager.stammdaten.creditRules.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.stammdaten.creditRules.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id, pathname]);

  // Open modals based on state
  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal(
        <CreateUpdateCreditRuleModalView classes={classStore.classes} />,
        {
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        }
      );
    }
    if (shouldOpenEditModal) {
      const ruleData = store.getCreditRule(id);
      if (ruleData) {
        openModal(
          <CreateUpdateCreditRuleModalView
            creditRule={ruleData}
            classes={classStore.classes}
          />,
          {
            backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
          }
        );
      }
    }
  }, [
    shouldOpenCreateModal,
    shouldOpenEditModal,
    id,
    store,
    classStore.classes,
  ]);

  const isLoading = creditRules.isLoading || classes.isLoading;

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('creditRules.title')}
        description={t('creditRules.description')}
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title={t('creditRules.createButton')}
            label={t('creditRules.createButton')}
            modalClassName="dark:bg-gray-30 max-w-[600px]"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            disabled={isLoading}
            view={
              <CreateUpdateCreditRuleModalView
                onClose={closeModal}
                classes={classStore.classes}
              />
            }
          />
        </div>
      </HorizontalFormBlockWrapper>

      <div className="mt-10">
        <h3 className="text-lg font-semibold">{t('creditRules.allRules')}</h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('creditRules.allRulesDescription')}
        </p>
        {isLoading ? (
          <div className="mt-6">
            <LoadingSpinner label={tCommon('loading')} />
          </div>
        ) : (
          <CreditRulesTable
            loading={creditRules.isLoading}
            data={creditRules.isError ? [] : store.creditRules}
            classes={classStore.classes}
            className="mt-6"
          />
        )}
      </div>
    </div>
  );
}
