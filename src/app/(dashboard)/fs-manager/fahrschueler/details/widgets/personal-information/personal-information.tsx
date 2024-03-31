import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { StudentType } from 'store/fs-manager/types';

const PersonalInformation = ({
  student,
}: {
  student: StudentType | undefined;
}) => {
  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Personal Information</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-primary-100`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className=" rounded-lg px-5 py-7 text-sm text-gray-500">
              <div className="relative flex flex-wrap justify-between gap-6">
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    First Name:
                  </h5>
                  <p className="text-sm">{student?.first_name}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Middle Name:
                  </h5>
                  <p className="text-sm">{student?.middle_name}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Last Name:
                  </h5>
                  <p className="text-sm">{student?.last_name}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Birthday:</h5>
                  <p className="text-sm">{student?.birthday}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Place of Birth:
                  </h5>
                  <p className="text-sm">{student?.place_of_birth}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Email:</h5>
                  <p className="text-sm">
                    <a href="mailto:diala@gmail.com">{student?.email}</a>
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Phone:</h5>
                  <p className="text-sm">
                    <a href="tel:1234567890">+{student?.telephone}</a>
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Registration:
                  </h5>
                  <p className="text-sm">
                    {
                      // get full date from string
                      student?.registered_at?.split('T')[0]
                    }
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Address:</h5>
                  <p className="text-sm">{student?.address}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Zip Code:</h5>
                  <p className="text-sm">{student?.postcode}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">City:</h5>
                  <p className="text-sm">{student?.city}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Country:</h5>
                  <p className="text-sm">{student?.country}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Language:</h5>
                  <p className="text-sm">{student?.language}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Nationality:
                  </h5>
                  <p className="text-sm">{student?.citizenship}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Expiration Nr:
                  </h5>
                  <p className="text-sm">343934034582</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Expiration:
                  </h5>
                  <p className="text-sm">
                    {' '}
                    {student?.expiration_date || '02.12.23'}
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Testing center:
                  </h5>
                  <p className="text-sm">{student?.test_center || 'Erfurt'}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">TÜV:</h5>
                  <p className="text-sm">
                    Niederlassung Erfurt {student?.test_center || 'Erfurt'}
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">
                    Visual Aid:
                  </h5>
                  <p className="text-sm">{student?.visual_aid ? 'Yes' : 'No'}</p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Info 1:</h5>
                  <p className="text-sm">
                    {student?.extra_personal_info || 'Here is a short info.'}
                  </p>
                </div>
                <div className="relative flex w-[30%] items-center">
                  <h5 className="h-fit w-[30%] text-sm font-bold">Info 2:</h5>
                  <p className="text-sm">
                    {student?.extra_training_info ||
                      'Here is another short info.'}
                  </p>
                </div>
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default PersonalInformation;
