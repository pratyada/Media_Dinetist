import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface ICreateContentData {
  title: string;
  caption?: string;
  hashtags?: string[];
  mediaType?: string;
  mediaAssets?: string[];
  socialAccountId?: string;
  status?: string;
  scheduledAt?: string;
  notes?: string;
  aiGenerated?: boolean;
  aiPrompt?: string;
}

export interface ICreateContentType<R> extends IMutationProp<R> {
  data: ICreateContentData;
}

export default function useCreateContent() {
  return useMutation({
    mutationFn: async (params: ICreateContentType<any>) => {
      const response = await axiosInstance.post('/content', params.data);

      return response.data;
    },
    async onSuccess(data, { onSuccess }) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }) {
      await onError?.(error);
    },
  });
}
