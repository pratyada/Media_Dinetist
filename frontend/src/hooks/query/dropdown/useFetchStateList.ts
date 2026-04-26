import { useQuery } from '@tanstack/react-query';
import { IApiResponse } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IState {
  name: string;
  isoCode: string;
  countryCode: string;
  latitude?: string | null;
  longitude?: string | null;
}

export default function useFetchStateList({
  countryCode,
}: {
  countryCode?: string;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.DROPDOWN.FETCH_STATE_LIST, countryCode],
    queryFn: async () => {
      const response = await axiosInstance.get<IApiResponse<IState[]>>(
        '/dropdown/state',
        {
          params: {
            countryCode,
          },
        },
      );

      return response.data.data;
    },
    refetchOnMount: false,
    enabled: !!countryCode,
  });
}
