import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IDeleteAssetType<R> extends IMutationProp<R> {
  id: string;
}

export default function useDeleteAsset() {
  return useMutation({
    mutationFn: async (params: IDeleteAssetType<any>) => {
      const response = await axiosInstance.delete(`/asset/${params.id}`);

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
