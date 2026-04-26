import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export default function useFetchAiSuggestions() {
  return useQuery({
    queryKey: [QUERY_KEYS.CONTENT.FETCH_PIPELINE, 'ai-suggestions'],
    queryFn: async () => {
      const response = await axiosInstance.get<{ data: string[] }>(
        '/content-brain/suggestions',
      );

      return response.data.data;
    },
    refetchInterval: 5 * 60 * 1000, // refresh every 5 min
  });
}
