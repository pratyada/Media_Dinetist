import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IAddValueToDropdown {
  type: string;
  name: string;
  parentType?: string;
}

export interface IAddValueToDropdownType<R> extends IMutationProp<R> {
  data: IAddValueToDropdown;
}

export interface IAddValueToDropdownResponse {
  data: {
    _id: string;
  };
}

export default function useAddValueToDropdown() {
  return useMutation({
    mutationFn: async (
      data: IAddValueToDropdownType<IAddValueToDropdownResponse>,
    ) => {
      const response = await axiosInstance.post('/dropdown', data.data);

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
