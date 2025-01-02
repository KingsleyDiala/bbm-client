import { useGlobalFetch } from '@/hooks/use-global-fetch';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';

export const useFetchTestPlans = () => {
  const { useFetchData, useCreateData, useUpdateData } = useGlobalFetch({
    queryKey: 'training-appointments',
    fetchFunction: (id) =>
      testsPlanApi.fetch(id as string).then((res) => res.data), // Extract data from AxiosResponse
    createFunction: (data: any) =>
      testsPlanApi.create(data).then((res) => res.data), // Extract data from AxiosResponse
    updateFunction: ({
      data,
      id,
    }: {
      data: Partial<any>;
      id: string | number;
    }) => testsPlanApi.update(id as string, data).then((res) => res.data), // Extract data from AxiosResponse
  });

  return {
    fetchTestPlans: useFetchData,
    createTestPlan: useCreateData,
    updateData: useUpdateData,
  };
};
