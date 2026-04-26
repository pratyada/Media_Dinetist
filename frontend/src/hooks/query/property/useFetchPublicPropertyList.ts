import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';

export interface IPublicProperty {
  name: string;
  slug: string;
}

export default function useFetchPublicPropertyList() {
  return useQuery({
    queryKey: ['PUBLIC_PROPERTY_LIST'],
    queryFn: async () => {
      const response = await axiosInstance.get<{ data: IPublicProperty[] }>('/property/list', {
        headers: { publicApi: true },
      });
      return response.data.data ?? [];
    },
    staleTime: 10 * 60 * 1000, // cache for 10 min — list rarely changes
    retry: 1,
  });
}
