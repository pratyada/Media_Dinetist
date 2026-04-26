import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface IAsset {
  _id: string;
  name: string;
  s3Key: string;
  s3Url: string;
  mimeType: string;
  fileSize: number;
  type: 'image' | 'video' | 'document';
  source: 'upload' | 'google_drive' | 'ai_generated';
  tags: string[];
  category: string;
  createdAt: string;
}

export interface IFetchAssetsParams {
  page?: number;
  limit?: number;
  type?: string;
  category?: string;
  search?: string;
}

export default function useFetchAssets(params: IFetchAssetsParams) {
  return useQuery({
    queryKey: [QUERY_KEYS.ASSET.FETCH_LIST, params],
    queryFn: async () => {
      const response = await axiosInstance.get<{
        data: IAsset[];
        total: number;
        page: number;
        limit: number;
      }>('/asset', { params });

      return response.data;
    },
  });
}
