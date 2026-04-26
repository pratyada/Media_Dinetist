import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IMoveContentType<R> extends IMutationProp<R> {
  id: string;
  data: {
    pipelineStage: string;
    position?: number;
  };
}

export default function useMoveContent() {
  return useMutation({
    mutationFn: async (params: IMoveContentType<any>) => {
      const response = await axiosInstance.patch(
        `/content/${params.id}/move`,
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
