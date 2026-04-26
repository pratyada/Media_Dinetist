import { useQuery } from '@tanstack/react-query';
import { IApiResponse } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface ICity {
  name: string;
  countryCode: string;
  stateCode: string;
  latitude?: string | null;
  longitude?: string | null;
}

export default function useFetchCityList({
  countryCode,
  stateCode,
}: {
  countryCode?: string;
  stateCode?: string;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.DROPDOWN.FETCH_CITY_LIST, countryCode, stateCode],
    queryFn: async () => {
      const response = await axiosInstance.get<IApiResponse<ICity[]>>(
        '/dropdown/city',
        {
          params: {
            countryCode,
            stateCode,
          },
        },
      );

      return response.data.data;
    },
    refetchOnMount: false,
    enabled: !!countryCode,
  });
}
