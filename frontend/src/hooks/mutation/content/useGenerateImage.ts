import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IGenerateImageData {
  prompt: string;
  quality?: 'low' | 'medium' | 'high';
  size?: '1024x1024' | '1024x1536' | '1536x1024';
  contentId?: string;
  category?: string;
}

export interface IGenerateImageResult {
  assetId: string;
  s3Key: string;
  prompt: string;
  model: string;
  quality: string;
  size: string;
  attachedToContent: boolean;
}

export interface IGenerateImageType<R> extends IMutationProp<R> {
  data: IGenerateImageData;
}

export default function useGenerateImage() {
  return useMutation({
    mutationFn: async (params: IGenerateImageType<any>) => {
      const response = await axiosInstance.post<{ data: IGenerateImageResult }>(
        '/content-brain/generate-image',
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
