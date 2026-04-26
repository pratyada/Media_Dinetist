import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IContent {
  _id: string;
  title: string;
  caption: string;
  hashtags: string[];
  mediaType: 'image' | 'carousel' | 'reel' | 'story';
  mediaAssets: string[];
  status: 'draft' | 'review' | 'approved' | 'scheduled' | 'publishing' | 'published' | 'failed';
  scheduledAt: string;
  publishedAt: string;
  socialAccountId: string;
  aiGenerated: boolean;
  notes: string;
  approvedBy: string;
  approvedAt: string;
  igMediaId: string;
  createdAt: string;
}

export interface IFetchContentsParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  start?: string;
  end?: string;
}

export default function useFetchContents(params: IFetchContentsParams) {
  return useQuery({
    queryKey: [QUERY_KEYS.CONTENT.FETCH_LIST, params],
    queryFn: async () => {
      const response = await axiosInstance.get<{
        data: IContent[];
        total: number;
        page: number;
        limit: number;
      }>('/content', { params });

      return response.data;
    },
  });
}
