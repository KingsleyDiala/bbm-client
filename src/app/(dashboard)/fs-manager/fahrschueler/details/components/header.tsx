import React from 'react'
import NewRecord from '../new-record-button';

const StudentDetailHeader = () => {
  return (
    <div className="h-[90px] flex justify-between items-center">
      <div className="flex flex-col justify-center">
        <h1>Markus Stephen</h1>
        <p>ID: 2938475293</p>
      </div>
      <div>
        <NewRecord />
      </div>
    </div>
  );
}

export default StudentDetailHeader;