import { uploadApi } from '@/data/api/upload-api';
import { useQuery } from 'react-query';

/**
 * useFileUrl - Hook to fetch a signed URL for any file by its ID
 * @param fileId string | null - The file identifier
 * @returns useQuery result with { url: string } | null
 */
export const useFileUrl = (fileId: string | null) => {
  return useQuery<{ url: string } | null>(
    ['fileUrl', fileId],
    async () => {
      if (!fileId) return null;
      const response = await uploadApi.signedUrl(fileId);
      // Backend returns { success, message, data: { download_url, expires_in } }
      const data = response?.data as any;
      // Handle both 'url' and 'download_url' response formats
      const url = data?.url || data?.download_url || null;
      return url ? { url } : null;
    },
    {
      enabled: !!fileId,
      refetchOnWindowFocus: false,
      cacheTime: 30000,
    }
  );
};
