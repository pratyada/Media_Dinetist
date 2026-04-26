import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IDeleteTemplateType<R> extends IMutationProp<R> {
  id: string;
}

export interface IDeleteTemplateResponse {
  message: string;
}

export default function useDeleteTemplate() {
  return useMutation({
    mutationFn: async (data: IDeleteTemplateType<IDeleteTemplateResponse>) => {
      if (!data.id) {
        return;
      }

      const response = await axiosInstance.delete(`/template/${data.id}`);

      return response.data;
    },
    async onSuccess(data, { onSuccess }, context) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }, context) {
      await onError?.(error);
    },
  });
}
