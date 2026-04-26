import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IUploadAssetType<R> extends IMutationProp<R> {
  data: FormData;
}

export default function useUploadAsset() {
  return useMutation({
    mutationFn: async (params: IUploadAssetType<any>) => {
      const response = await axiosInstance.post('/asset/upload', params.data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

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
