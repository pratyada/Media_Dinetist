import { useQuery } from '@tanstack/react-query';
import { PaginatedDataType } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IUser {
  _id: string;
  firstName: string;
  lastName?: string;
  role: string;
  email: string;
  countryCode: string;
  phone: string;
  username: string;
  acls: string[];
}

export interface IFetchUserListFilterWithPagination {
  page?: number;
  limit?: number;
  search?: string;
}

export default function useFetchUserList(
  filter: IFetchUserListFilterWithPagination,
) {
  return useQuery({
    queryKey: [QUERY_KEYS.USER.FETCH_USER_LIST, filter],
    queryFn: async () => {
      const params: IFetchUserListFilterWithPagination = {
        page: filter.page ?? 1,
        limit: filter.limit ?? 20,
      };

      if (filter.search) {
        params.search = filter.search;
      }

      const response = await axiosInstance.get<PaginatedDataType<IUser>>(
        '/user',
        { params },
      );

      return response.data;
    },
    refetchOnMount: false,
  });
}
