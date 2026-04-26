import { useQuery } from '@tanstack/react-query';
import { IApiResponse } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface Timezones {
  zoneName: string;
  gmtOffset: number;
  gmtOffsetName: string;
  abbreviation: string;
  tzName: string;
}

export interface ICountry {
  name: string;
  phonecode: string;
  isoCode: string;
  flag: string;
  currency: string;
  latitude: string;
  longitude: string;
  timezones?: Timezones[];
}

export default function useFetchCountryList() {
  return useQuery({
    queryKey: [QUERY_KEYS.DROPDOWN.FETCH_COUNTRY_LIST],
    queryFn: async () => {
      const response =
        await axiosInstance.get<IApiResponse<ICountry[]>>('/dropdown/country');

      return response.data.data;
    },
    refetchOnMount: false,
  });
}
