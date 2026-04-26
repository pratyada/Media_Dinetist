import { debounce } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { PaginatedDataType } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';
import { IUser } from '../user/useFetchUserList';

export interface ITemplate {
  _id: string;
  name: string;
  subject: string;
  html: string;
  createdByDetails?: IUser;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface IFetchTemplates {
  page?: number;
  limit?: number;
  search?: string;
}

export default function useFetchTemplates({
  limit,
  page,
  search,
}: IFetchTemplates) {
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
      QUERY_KEYS.TEMPLATE.FETCH_TEMPLATES,
      limit,
      page,
      debouncedSearch,
    ],
    queryFn: async () => {
      const params = {
        page: page ?? 1,
        limit: limit ?? 20,
        search: debouncedSearch,
      };

      const response = await axiosInstance.get<PaginatedDataType<ITemplate>>(
        '/template',
        { params },
      );

      return response.data;
    },
    refetchOnMount: false,
  });
}
