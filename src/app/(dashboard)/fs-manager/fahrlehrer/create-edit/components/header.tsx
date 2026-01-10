import React from 'react';

// Props
interface Props {
  title?: string;
}

const StudentCreateHeader = ({ title = 'Title' }: Props) => {
  return (
    <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 pb-8 pt-3">
      <div className="flex flex-col justify-center">
        <h1>{title}</h1>
      </div>
    </div>
  );
};

export default StudentCreateHeader;
