import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IGenerateIdeasData {
  socialAccountId?: string;
  context?: string;
  platform?: string;
  preferredFormat?: string;
}

export interface IGenerateIdeasType<R> extends IMutationProp<R> {
  data: IGenerateIdeasData;
}

export default function useGenerateIdeas() {
  return useMutation({
    mutationFn: async (params: IGenerateIdeasType<any>) => {
      const response = await axiosInstance.post(
        '/content-brain/generate-ideas',
        params.data,
      );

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
