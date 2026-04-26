import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IFetchCustomerListFilter {
  search: string;
}

export interface ICustomer {
  _id: string;
  name: string;
  email: string;
  phoneNo: string;
  city?: string;
  state?: string;
  country?: string;
  category?: string[];
}

export default function useFetchCustomerList({
  search,
}: IFetchCustomerListFilter) {
  return useQuery({
    queryKey: [QUERY_KEYS.CUSTOMER.FETCH_CUSTOMER_LIST, search],
    queryFn: async () => {
      const params = {
        search: search ?? '',
      };

      const response = await axiosInstance.get<ICustomer[]>('/customer', {
        params,
      });

      return response.data;
    },
    enabled: search?.length >= 3,
  });
}
