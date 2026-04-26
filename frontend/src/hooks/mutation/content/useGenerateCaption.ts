import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IGenerateCaptionData {
  topic: string;
  socialAccountId?: string;
  tone?: string;
  postType?: string;
  targetAudience?: string;
  additionalContext?: string;
}

export interface ICaptionResult {
  caption: string;
  hashtags: string[];
  bestPostingTime: string;
  alternativeCaptions: string[];
}

export interface IGenerateCaptionType<R> extends IMutationProp<R> {
  data: IGenerateCaptionData;
}

export default function useGenerateCaption() {
  return useMutation({
    mutationFn: async (params: IGenerateCaptionType<any>) => {
      const response = await axiosInstance.post<{ data: ICaptionResult }>(
        '/content/generate-caption',
        params.data,
      );

      return response.data.data;
    },
    async onSuccess(data, { onSuccess }) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }) {
      await onError?.(error);
    },
  });
}
