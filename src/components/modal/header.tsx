import React from 'react';
import { Title } from 'rizzui';

interface ModalHeaderProps {
  heading?: string;
}

const ModalHeader = ({ heading = 'Add Heading' }: ModalHeaderProps) => {
  return (
    <div className="flex h-[50px] flex-shrink-0 items-center justify-between border-b border-gray-200">
      <div className="flex flex-col justify-center">
        <Title as="h3" className="mb-6 text-xl">
          {heading}
        </Title>
      </div>
    </div>
  );
};

export default ModalHeader;
