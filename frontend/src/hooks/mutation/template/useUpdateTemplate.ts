import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { ICreateTemplate } from './useCreateTemplate';

export interface IUpdateTemplateType<R> extends IMutationProp<R> {
  data: ICreateTemplate;
  id: string;
}

export interface IUpdateTemplateResponse {
  message: string;
}

export default function useUpdateTemplate() {
  return useMutation({
    mutationFn: async (data: IUpdateTemplateType<IUpdateTemplateResponse>) => {
      const response = await axiosInstance.patch(
        `/template/${data.id}`,
        data.data,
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
