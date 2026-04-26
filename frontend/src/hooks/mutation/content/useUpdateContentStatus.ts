import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IUpdateContentStatusType<R> extends IMutationProp<R> {
  id: string;
  data: {
    status: string;
    notes?: string;
  };
}

export default function useUpdateContentStatus() {
  return useMutation({
    mutationFn: async (params: IUpdateContentStatusType<any>) => {
      const response = await axiosInstance.patch(
        `/content/${params.id}/status`,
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
