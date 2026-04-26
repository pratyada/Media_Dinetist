import { useQuery } from '@tanstack/react-query';
import { IApiResponse } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IDropdown {
  _id: string;
  name: string;
  type: string;
  parentType?: string;
  category?: string;
}

export default function useFetchDropdownList({
  type,
  category,
}: {
  type: string;
  category?: string;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.DROPDOWN.FETCH_DROPDOWN_LIST, type, category],
    queryFn: async () => {
      const response = await axiosInstance.get<IApiResponse<IDropdown[]>>(
        `/dropdown/${type}`,
        {
          params: {
            category,
          },
        },
      );

      return response.data.data;
    },
    refetchOnMount: false,
    enabled: !!type,
  });
}
