import { invoiceApi } from '@/data/api/helper/invoice';
import { useQuery } from 'react-query';

export const useInvoicePdf = (id: string | null) => {
  return useQuery<ArrayBuffer | null>(
    ['invoicePdf', id],
    async () => {
      if (!id) return null;
      const response = await invoiceApi.getPdf(id);
      return response.data;
    },
    {
      enabled: !!id,
      refetchOnWindowFocus: false,
    }
  );
};
