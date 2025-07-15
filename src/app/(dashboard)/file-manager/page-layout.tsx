'use client';

import { useSearchParams } from 'next/navigation';
import FileGrid from '@/app/shared/file/manager/file-grid';
import FileListTable from '@/app/shared/file/manager/file-list/table';
import { useQuery } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { uploadApi } from '@/data/api/upload-api';
import ApiError from '@/components/ui/api-error';

export default function PageLayout() {
  const searchParams = useSearchParams();
  const layout = searchParams.get('layout');
  const isGridLayout = layout?.toLowerCase() === 'grid';

  const filesQuery = useQuery(QUERY_KEYS.FILES_QUERY, {
    queryFn: () => uploadApi.listFiles(),
    select: (data) => data.data.files,
  });

  if (filesQuery.isError) {
    return <ApiError error={filesQuery.error as any} retry={filesQuery.refetch} />;
  }

  return isGridLayout ? (
    <FileGrid />
  ) : (
    <FileListTable
      isLoading={filesQuery.isLoading || filesQuery.isFetching}
      data={filesQuery.data ?? []}
    />
  );
}
