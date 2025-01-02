import instructorApi from '@/data/api/fs-manager/instructor-api';
import { useGlobalFetch } from '../use-global-fetch';
import { ModifiedTInstructor } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-default-values';

export const useFetchInstructors = () => {
  const { useFetchData, useCreateData, useUpdateData } = useGlobalFetch({
    queryKey: 'training-appointments',
    fetchFunction: (id) =>
      instructorApi.fetch(id as string).then((res) => res.data), // Extract data from AxiosResponse
    createFunction: (data: ModifiedTInstructor) =>
      instructorApi.create(data).then((res) => res.data), // Extract data from AxiosResponse
    updateFunction: ({ data, id }: { data: any; id: string | number }) =>
      instructorApi.update(id as string, data).then((res) => res.data), // Extract data from AxiosResponse
  });

  return {
    fetchInstructors: useFetchData,
    createInstructors: useCreateData,
    updateInstructors: useUpdateData,
  };
};
