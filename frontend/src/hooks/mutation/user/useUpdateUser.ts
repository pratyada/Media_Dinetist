import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { ICreateUser } from './useCreateUser';

export interface IUpdateUserType<R> extends IMutationProp<R> {
  data: Partial<ICreateUser>;
  id: string;
}

export interface IUpdateUserResponse {
  message: string;
}

export default function useUpdateUser() {
  return useMutation({
    mutationFn: async (data: IUpdateUserType<IUpdateUserResponse>) => {
      const response = await axiosInstance.patch(`/user/${data.id}`, data.data);

      return response.data;
    },
    async onSuccess(data, { onSuccess }) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }) {
      toast.error(error.response?.data.message ?? error.message ?? error);
      await onError?.(error);
    },
  });
}
