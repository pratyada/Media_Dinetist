import { debounce } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { PaginatedDataType } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';
import { ICustomer } from './useFetchCustomers';

export interface IFetchCustomerListFilterWithPagination {
  search?: string;
  page?: number;
  limit?: number;
  category?: string;
}

export default function useFetchCustomerListWithPagination({
  search,
  page,
  limit,
  category,
}: IFetchCustomerListFilterWithPagination) {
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
    queryKey: [
      QUERY_KEYS.CUSTOMER.FETCH_CUSTOMER_LIST,
      debouncedSearch,
      page,
      limit,
      category,
    ],
    queryFn: async () => {
      const params = {
        search: debouncedSearch ?? '',
        page: page ?? 1,
        limit: limit ?? 20,
        category: category ?? '',
      };

      const response = await axiosInstance.get<PaginatedDataType<ICustomer>>(
        '/customer/list',
        {
          params,
        },
      );

      return response.data;
    },
  });
}
