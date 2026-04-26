import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';

import { QUERY_KEYS } from 'src/hooks/constants';

export default function useFetchContactCategory() {
  return useQuery({
    queryKey: [QUERY_KEYS.CUSTOMER.FETCH_CUSTOMER_CATEGORY],
    queryFn: async () => {
      const res = await axiosInstance.get<{ data: string[] }>(
        `/customer/category`,
      );

      return res.data;
    },
    refetchOnMount: false,
  });
}
