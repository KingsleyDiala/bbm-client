import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { useCommonTranslation } from '@/hooks/use-translation';

interface PersonalInformationProps {
  benefactor: TBenefactor;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  benefactor,
}) => {
  const { t } = useCommonTranslation();
  const disclosureName = 'personal-information';
  const localStorageKey = 'benefactor-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring"
            >
              <h2>{t('forms.sections.personalInfo')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'personal-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-6 px-5 py-6">
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('operations.benefactor.companyName')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.email')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.email ? (
                          <a href={`mailto:${benefactor.email}`}>
                            {benefactor.email}
                          </a>
                        ) : (
                          '------'
                        )}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.telephone')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        <a href={`tel:${benefactor?.telephone}`}>
                          +{benefactor?.telephone}
                        </a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.registrationDate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {new Date(benefactor?.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.address')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.address || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.postalCode')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.postcode || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.city')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.city || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.branch')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.branches
                          ?.map((b) => b.name)
                          .join(', ') || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.paymentMethod')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.payment_methods
                          ?.map((pm) => pm.name)
                          .join(', ') || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.contactPerson')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.contact_person || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.companyRegistration')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.company_registration || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.vatNumber')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.vat_number || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.statementEmail')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.statement_email || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.sendMonthlyStatements')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.send_monthly_statements
                          ? t('yes')
                          : t('no')}
                      </p>
                    </div>
                    {benefactor?.last_transaction_at && (
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          {t('forms.labels.lastTransaction')}:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {new Date(
                            benefactor.last_transaction_at
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default PersonalInformation;
