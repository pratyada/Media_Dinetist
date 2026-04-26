import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IAddCustomer {
  name: string;
  email: string;
  phoneNo: string;
  city?: string;
  state?: string;
  country?: string;
  category?: string[];
}

export interface IAddCustomerType<R> extends IMutationProp<R> {
  data: IAddCustomer;
}

export interface IAddCategoryResponse {
  message: string;
}

export default function useAddCustomer() {
  return useMutation({
    mutationFn: async (data: IAddCustomerType<IAddCategoryResponse>) => {
      const response = await axiosInstance.post('/customer', data.data);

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
