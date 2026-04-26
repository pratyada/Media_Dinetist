import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IUploadCustomerFileType<R> extends IMutationProp<R> {}

export interface IFetchUploadURL {
  data: {
    s3Link: string;
    path: string;
  };
}

export default function useFetchUploadURL() {
  return useMutation({
    mutationFn: async (data: IUploadCustomerFileType<IFetchUploadURL>) => {
      const response = await axiosInstance.get<IFetchUploadURL>(
        '/customer/get-upload-link',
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
