import React from 'react';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { Text } from '@/components/ui/text';
import SwitchComponent from '@/components/ui/switch-component';
import { useMutation } from '@tanstack/react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import toast from 'react-hot-toast';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const CATEGORY_MAP = [
  { label: 'Motorrad', key: 'motorrad' },
  { label: 'PKW', key: 'pkw' },
  { label: 'LKW', key: 'lkw' },
  { label: 'Bus', key: 'bus' },
  { label: 'Tractor', key: 'traktor' },
  { label: 'Seminar', key: 'seminar' },
  { label: 'Boat', key: 'boot' },
  { label: 'Drohne', key: 'drohne' },
  { label: 'Qualification', key: 'qualifikation' },
  { label: 'Others', key: 'sonstiges' },
];

const SelectsSection = () => {
  const store = useClassStore();
  const data = store.classes || [];
  const { showError } = useFeedbackModal();

  const categorizedData = CATEGORY_MAP.map(({ label, key }) => ({
    label,
    items: data.filter((item) => item.category.toLowerCase() === key),
  }));

  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TClass> }) =>
      classApi.update(id, data),
  });

  const handleUpdate = async (id: string, value: boolean) => {
    try {
      const res = await mutation.mutateAsync({
        id,
        data: { is_active: value },
      });
      store.updateClass(res.data);
      toast.success('Klasse erfolgreich aktualisiert.');
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        'Fehler beim Aktualisieren der Klasse! Versuch es noch einmal.';
      showError(errorMessage, { title: 'Fehler' });
    }
  };

  return (
    <div className="flex w-full flex-wrap items-start justify-start gap-x-5 gap-y-16">
      {categorizedData.map(({ label, items }) => (
        <div
          key={label}
          className="flex min-w-[150px] flex-col justify-center gap-5"
        >
          <Text className="text-lg font-semibold">{label}</Text>
          {items.map((item) => (
            <SwitchComponent
              readOnly
              key={item.id}
              name={item.name}
              defaultSelected={item.is_active}
              onValueChange={(value) => handleUpdate(item.id, value)}
            >
              {item.name}
            </SwitchComponent>
          ))}
        </div>
      ))}
    </div>
  );
};

export default SelectsSection;
