import {
  TrainingAppointmentApiBody,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import { useGlobalFetch } from '@/hooks/use-global-fetch';

export const useTrainingAppointmentsApi = () => {
  const { useFetchData, useCreateData, useUpdateData } = useGlobalFetch({
    queryKey: 'training-appointments',
    fetchFunction: (id) =>
      trainingAppointmentsApi.fetch(id as number).then((res) => res.data), // Extract data from AxiosResponse
    createFunction: (data: TrainingAppointmentApiBody) =>
      trainingAppointmentsApi.create(data).then((res) => res.data), // Extract data from AxiosResponse
    updateFunction: ({
      data,
      id,
    }: {
      data: Partial<TrainingAppointmentApiBody>;
      id: string | number;
    }) =>
      trainingAppointmentsApi
        .update(id as number, data)
        .then((res) => res.data), // Extract data from AxiosResponse
  });

  return {
    fetchAppointments: useFetchData,
    createAppointment: useCreateData,
    updateAppointment: useUpdateData,
  };
};
