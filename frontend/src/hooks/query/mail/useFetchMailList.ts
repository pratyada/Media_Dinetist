import { debounce } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { PaginatedDataType } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IMailStatsType {
  _id: string;
  to: string;
  from: string;
  tag: string;
  userId: string;
  contentId: string;
  status: string;
  openCount: number;
  clickCount: number;
  openedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  userDetails?: {
    _id: string;
    role: string;
    email: string;
    phone: string;
    countryCode: string;
    dob: Date;
    firstName: string;
    lastName: string;
    seller: string;
  };
}

export default function useFetchMailList({
  filter,
}: {
  filter?: {
    page?: number;
    limit?: number;
    search?: string;
  };
}) {
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const handleSearch = useCallback(
    debounce((value) => {
      setDebouncedSearch(value);
    }, 500),
    [],
  );

  useEffect(() => {
    handleSearch(filter?.search);
  }, [filter?.search]);

  return useQuery({
    queryKey: [
      QUERY_KEYS.MAIL.FETCH_MAIL_LIST,
      debouncedSearch,
      filter?.limit,
      filter?.page,
    ],
    queryFn: () => {
      return axiosInstance.get<PaginatedDataType<IMailStatsType>>(
        `/mail/stats`,
        {
          params: {
            page: filter?.page || 1,
            limit: filter?.limit || 50,
            search: filter?.search || undefined,
          },
        },
      );
    },
    refetchOnMount: false,
  });
}
