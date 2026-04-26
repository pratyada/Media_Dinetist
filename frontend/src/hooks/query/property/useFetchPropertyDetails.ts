import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IPropertyDetails {
  _id: string;
  name: string;
  country: string;
  state: string;
  city: string;
  latitude: string;
  longitude: string;
  countryCode: string;
  phone: string;
  email: string;
  address: string;
  bankAccountName?: string;
  bankAccountNo?: string;
  bankAccountIfsc?: string;
  bankAccountType?: string;
  accountPan?: string;
  gstin?: string;
  marketingEmails?: string[];
  companyLogo?: string;
}

export default function useFetchPropertyDetails() {
  return useQuery({
    queryKey: [QUERY_KEYS.PROPERTY.FETCH_PROPERTY_DETAILS],
    queryFn: async () => {
      const response = await axiosInstance.get<IPropertyDetails>('/property');

      return response.data;
    },
    refetchOnMount: false,
  });
}
