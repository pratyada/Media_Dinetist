import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IResetPassword<R> extends IMutationProp<R> {
  data: {
    token: string;
    password: string;
    confirmPassword: string;
  };
}

export interface IResetPasswordResponse {
  message: string;
}

export default function useResetPassword() {
  return useMutation({
    mutationFn: async (data: IResetPassword<IResetPasswordResponse>) => {
      const res = await axiosInstance.post<IResetPasswordResponse>(
        '/auth/password/reset',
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
