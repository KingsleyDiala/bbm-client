import React from 'react';
import { Tooltip } from '@/components/ui/tooltip';
import { IoMail, IoCall } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import BenefactorContainerView from '../../../[[...id]]/create-edit/components/container';
import { HiBuildingOffice2 } from 'react-icons/hi2';
import { BenefactorDetailsView } from '../..';

const ProfileCard = ({ benefactor }: { benefactor: TBenefactor }) => {
  const { openModal, closeModal } = useCustomModal();

  const handleUpdate = () => {
    openModal({
      view: (
        <BenefactorContainerView
          benefactor={benefactor}
          onClose={() => {
            openModal({
              view: (
                <BenefactorDetailsView
                  onClose={closeModal}
                  benefactor={benefactor}
                />
              ),
              size: '5xl',
              className: 'max-w-[1900px] dark:bg-gray-30',
              isDismissible: false,
            });
          }}
        />
      ),
      className: 'max-w-[1000px]',
    });
  };
  return (
    <div className="flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-50 dark:text-gray-800">
      <HiBuildingOffice2 className="h-[130px] w-[130px]" />
      <div className="flex flex-col gap-2 text-center">
        <h3 className="text-2xl font-bold">{benefactor.name}</h3>
        <p className="text-sm">ID: {benefactor?.id}</p>
        <h5 className="text-sm">Kostenträger</h5>
        <div className="flex items-center justify-center gap-4">
          <Tooltip
            size="sm"
            content={() => 'E-Mail senden'}
            placement="top"
            color="invert"
          >
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`mailto:${benefactor?.email}`}
              className="cursor-pointer"
            >
              <IoMail
                className=" hover:!border-gray-900 hover:text-primary "
                size={20}
              />
            </Link>
          </Tooltip>
          <Tooltip
            size="sm"
            content={() => 'Kostenträger anrufen'}
            placement="top"
            color="invert"
          >
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={`tel:${benefactor?.telephone}`}
            >
              <IoCall
                className=" hover:!border-gray-900 hover:text-primary"
                size={20}
              />
            </Link>
          </Tooltip>
        </div>
        <p className="text-sm">
          {benefactor?.address} <br /> {benefactor?.postcode} {benefactor?.city}
        </p>
      </div>

      {benefactor && (
        <Button
          onClick={handleUpdate}
          className="mt-5 w-[70%] bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-gray-900"
        >
          Kostenträger bearbeiten
        </Button>
      )}
    </div>
  );
};

export default ProfileCard;
