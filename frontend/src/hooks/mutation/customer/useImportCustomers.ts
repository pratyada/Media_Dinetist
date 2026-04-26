import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IImportCustomer {
  path: string;
}

export interface IImportCustomerType<R> extends IMutationProp<R> {
  data: IImportCustomer;
}

export interface IImportCustomerRespons {
  data: {
    message: string;
  };
}

export default function useImportCustomer() {
  return useMutation({
    mutationFn: async (data: IImportCustomerType<IImportCustomerRespons>) => {
      const response = await axiosInstance.post(
        '/customer/import-customer',
        data.data,
      );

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
