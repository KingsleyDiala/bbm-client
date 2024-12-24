import { IoCreateOutline } from 'react-icons/io5';
import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';

interface ViewProps {}
const View: React.FC<ViewProps> = () => {
  const safeBack = useSafeBack();
  const buttons = [
    { name: 'Prüfung', url: '#' },
    { name: 'Zahlung', url: '#' },
    { name: 'Fahrtermin', url: '#' },
    { name: 'Theorieunterricht', url: '#' },
  ];
  return (
    <div className="flex h-fit min-h-[400px] flex-col items-center justify-start gap-2 !bg-gray-100">
      {/* Header */}
      <div className="flex w-full items-center justify-end p-6 pb-0">
        <Button
          className="dark:text-primary-900"
          title="Abbrechen"
          variant="text"
          onClick={safeBack}
        >
          <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
        </Button>
      </div>
      {/* Body */}
      <div className="flex w-full flex-col items-center justify-center gap-3 pb-6 text-center">
        <IoCreateOutline className="text-[3rem] text-gray-400" />
        <h3>Neuen Eintrag anlegen.</h3>
        <p>
          Einen neuen Eintrag für den ausgewählten Fahrschüler erfassen. <br />
          Wähle den zu aktualisierenden Eintrag.
        </p>
        <div className="flex w-[300px] flex-col items-center justify-center gap-2 py-4 sm:w-[400px]">
          {buttons.map((item, index) => (
            <Button
              key={index}
              className="w-full border-1 border-solid border-gray-300 hover:border-[1px] hover:border-solid hover:border-primary dark:bg-gray-100 dark:text-primary-900 dark:hover:border-primary dark:hover:!bg-gray-100"
              title={item.name}
              variant="flat"
            >
              {<span className="text-gray-6700">{item.name}</span>}
            </Button>
          ))}
        </div>
      </div>
      {/* Footer */}
      <div className="flex w-full items-center justify-end border-t-1 border-solid border-gray-300 p-6">
        <Button
          className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
          title="Abbrechen"
          variant="solid"
          onClick={safeBack}
        >
          Abbrechen
        </Button>
      </div>
    </div>
  );
};

export default View;
