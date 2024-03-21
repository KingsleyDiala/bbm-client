import React from 'react';
import { TbServerOff } from 'react-icons/tb';
import { Text } from 'rizzui';

interface FetchingErrorProps {
  message?: string;
}

const FetchingError: React.FC<FetchingErrorProps> = ({ message = 'Fehler beim Laden von Inhalt!' }) => {
  return (
    <div className="flex w-full h-full flex-col items-center justify-center pb-8 pt-7">
      <TbServerOff size={90} />
      <Text className="mt-4 text-[15px]">{message}</Text>
    </div>
  );
};

export default FetchingError;