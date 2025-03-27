'use client';

import { PiPlusBold } from 'react-icons/pi';
import { useAddQuery } from '@/hooks/use-add-query';
import ButtonGroupComponent from '@/components/ui/button-group';

interface RoleCardProps {
  className?: string;
}

export default function NewRecord({}: RoleCardProps) {
  const { addQuery } = useAddQuery();

  return (
    <>
      <ButtonGroupComponent
        mainButton={{
          onClick: () =>
            addQuery('newStudentEntry', 'true', { replaceAll: true }),
          label: 'Neuer Eintrag',
          startContent: <PiPlusBold />,
        }}
        dropdownButtons={[
          {
            onClick: () =>
              addQuery('newTestEntry', 'true', { replaceAll: true }),
            label: 'Prüfung',
            description: 'Einen Prüfungstermin buchen oder protokollieren',
          },
          {
            onClick: () =>
              addQuery('newPaymentEntry', 'true', { replaceAll: true }),
            label: 'Zahlung',
            description: 'Zahlung verbuchen oder erfassen',
          },
          {
            onClick: () =>
              addQuery('newDriveEntry', 'true', { replaceAll: true }),
            label: 'Fahrtermin',
            description: 'Fahrtermin buchen oder protokollieren ',
          },
          {
            onClick: () =>
              addQuery('newTheoryEntry', 'true', { replaceAll: true }),
            label: 'Theorieunterricht',
            description: 'Themen für den Theorieunterricht eintragen',
          },
        ]}
      />
    </>
  );
}
