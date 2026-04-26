import { debounce } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IFetchTotalRevenue {
  mailOpened: number;
  mailSent: number;
  clickCount: number;
  bounceCount: number;
}

export default function useFetchMailStats({ search }: { search?: string }) {
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const handleSearch = useCallback(
    debounce((value) => {
      setDebouncedSearch(value);
    }, 500),
    [],
  );

  useEffect(() => {
    handleSearch(search);
  }, [search]);

  return useQuery({
    queryKey: [QUERY_KEYS.MAIL.FETCH_MAIL_STATS, debouncedSearch],
    queryFn: async () => {
      const params: {
        search?: string;
      } = {};

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      const response = await axiosInstance.get<{
        data: IFetchTotalRevenue;
      }>('/mail/analytics', {
        params,
      });

      return response.data.data;
    },
  });
}
