import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';
import { IContent } from './useFetchContents';

export default function useFetchContentCalendar({
  start,
  end,
}: {
  start: string;
  end: string;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.CONTENT.FETCH_CALENDAR, start, end],
    queryFn: async () => {
      const response = await axiosInstance.get<{
        data: Record<string, IContent[]>;
      }>('/content/calendar', { params: { start, end } });

      return response.data.data;
    },
    enabled: !!start && !!end,
  });
}
