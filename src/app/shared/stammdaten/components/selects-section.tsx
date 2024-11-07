import React from 'react';
import { Switch } from '@/components/ui/switch';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { Text } from '@/components/ui/text';

const SelectsSection = () => {
  const store = useClassStore();
  const data = store.classes;

  const classB = data?.filter((item) => item?.category.toLowerCase() === 'pkw');
  const classA = data?.filter(
    (item) => item?.category.toLowerCase() === 'motorrad'
  );
  const classC = data?.filter((item) => item?.category.toLowerCase() === 'lkw');
  const classD = data?.filter((item) => item?.category.toLowerCase() === 'bus');
  const boat = data?.filter((item) => item?.category.toLowerCase() === 'boot');
  const drone = data?.filter(
    (item) => item?.category.toLowerCase() === 'drohne'
  );
  const seminar = data?.filter(
    (item) => item?.category.toLowerCase() === 'seminar'
  );
  const others = data?.filter(
    (item) => item?.category.toLowerCase() === 'sonstiges'
  );
  const qualification = data?.filter(
    (item) => item?.category.toLowerCase() === 'qualifikation'
  );
  const tractor = data?.filter(
    (item) => item?.category.toLowerCase() === 'traktor'
  );

  return (
    <div className="flex w-full flex-wrap items-start justify-start gap-x-5 gap-y-16">
      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Motorrad</Text>
        {classA &&
          classA.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">PKW</Text>
        {classB &&
          classB.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">LKW</Text>
        {classC &&
          classC.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Bus</Text>
        {classD &&
          classD.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Tractor</Text>
        {tractor &&
          tractor.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Seminar</Text>
        {seminar &&
          seminar.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Boat</Text>
        {boat &&
          boat.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Drohne</Text>
        {drone &&
          drone.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Qualification</Text>
        {qualification &&
          qualification.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>

      <div className="flex min-w-[150px] flex-col justify-center">
        <Text className="text-lg font-semibold">Others</Text>
        {others &&
          others.map((item) => (
            <Switch
              readOnly
              key={item.id}
              name={item.name}
              label={item.name}
              checked={item.is_active}
              switchClassName="dark:border-gray-400"
              handlerClassName="dark:bg-gray-400"
              className="mt-5"
              labelClassName="text-sm font-medium ml-5"
            />
          ))}
      </div>
    </div>
  );
};

export default SelectsSection;
