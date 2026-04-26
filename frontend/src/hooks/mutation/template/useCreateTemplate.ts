import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface ICreateTemplate {
  name: string;
  subject: string;
  html: string;
}

export interface ICreateTemplateType<R> extends IMutationProp<R> {
  data: ICreateTemplate;
}

export interface ICreateTemplateResponse {
  data: {
    _id: string;
  };
  message: string;
}

export default function useCreateTemplate() {
  return useMutation({
    mutationFn: async (data: ICreateTemplateType<ICreateTemplateResponse>) => {
      const response = await axiosInstance.post('/template', data.data);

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
