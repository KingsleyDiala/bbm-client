'use client';

import { useSearchParams } from 'next/navigation';
import FileGrid from '@/app/shared/file/manager/file-grid';
import FileListTable from '@/app/shared/file/manager/file-list/table';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { uploadApi } from '@/data/api/upload-api';
import ApiError from '@/components/ui/api-error';

export default function PageLayout() {
  const searchParams = useSearchParams();
  const layout = searchParams.get('layout');
  const isGridLayout = layout?.toLowerCase() === 'grid';

  const filesQuery = useQuery({
    queryKey: [QUERY_KEYS.FILES_QUERY],
    queryFn: () => uploadApi.listFiles(),
    select: (response) => {
      // Backend returns { success, message, data: { files, count } }
      // But Axios or interceptor extracts it, so response.data = { files, count }
      return (response?.data as any)?.files || [];
    },
  });

  if (filesQuery.isError) {
    return (
      <ApiError error={filesQuery.error as any} retry={filesQuery.refetch} />
    );
  }

  return isGridLayout ? (
    <FileGrid
      data={filesQuery.data ?? []}
      error={filesQuery.error}
      isLoading={filesQuery.isLoading}
      refetch={filesQuery.refetch}
      isError={filesQuery.isError}
    />
  ) : (
    <FileListTable
      data={filesQuery.data ?? []}
      error={filesQuery.error}
      isLoading={filesQuery.isLoading}
      refetch={filesQuery.refetch}
      isError={filesQuery.isError}
    />
  );
}
