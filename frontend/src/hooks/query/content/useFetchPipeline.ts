import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';
import { IContent } from './useFetchContents';

export interface IFetchPipelineParams {
  format?: string;
  platform?: string;
  pipelineStage?: string;
  assignedTo?: string;
  search?: string;
  start?: string;
  end?: string;
}

export interface IPipelineData {
  [stage: string]: {
    items: IContent[];
    count: number;
  };
}

export default function useFetchPipeline(params: IFetchPipelineParams) {
  return useQuery({
    queryKey: [QUERY_KEYS.CONTENT.FETCH_PIPELINE, params],
    queryFn: async () => {
      const response = await axiosInstance.get<{ data: IPipelineData }>(
        '/content/pipeline',
        { params },
      );

      return response.data.data;
    },
  });
}
