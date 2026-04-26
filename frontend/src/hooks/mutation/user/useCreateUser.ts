import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface ICreateUser {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  countryCode: string;
  phone: string;
  acls?: string[];
}

export interface ICreateUserType<R> extends IMutationProp<R> {
  data: ICreateUser;
}

export interface ICreateUserResponse {
  message: string;
}

export default function useCreateUser() {
  return useMutation({
    mutationFn: async (data: ICreateUserType<ICreateUserResponse>) => {
      const response = await axiosInstance.post('/user', data.data);

      return response.data;
    },
    async onSuccess(data, { onSuccess }, context) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }, context) {
      toast.error(error.response?.data.message ?? error.message ?? error);
      await onError?.(error);
    },
  });
}
