import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface ISendTemplate {
  category: string[];
  count: number;
}

export interface ISendTemplateType<R> extends IMutationProp<R> {
  data: ISendTemplate;
  id: string;
}

export interface ISendTemplateResponse {
  data: {
    count: number;
  };
  message: string;
}

export default function useSendTemplate() {
  return useMutation({
    mutationFn: async (data: ISendTemplateType<ISendTemplateResponse>) => {
      if (!data.id) {
        return;
      }

      const response = await axiosInstance.post(
        `/template/${data.id}/send`,
        data.data,
      );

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
