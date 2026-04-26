import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IForgotPassword<R> extends IMutationProp<R> {
  data: {
    username: string;
    slug: string;
  };
}

export interface IForgotPasswordResponse {
  message: string;
}

export default function useForgotPassword() {
  return useMutation({
    mutationFn: async (data: IForgotPassword<IForgotPasswordResponse>) => {
      const res = await axiosInstance.post<IForgotPasswordResponse>(
        '/auth/password/forgot',
        data.data,
        {
          headers: {
            publicApi: true,
          },
        },
      );

      return res.data;
    },
    onSuccess: async (res, { onSuccess }) => {
      await onSuccess?.(res);
    },
    onError: async (error: AxiosError<IErrorResponse>, { onError }) => {
      await onError?.(error);
    },
  });
}
