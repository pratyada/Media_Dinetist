import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface ICreateBrainDumpData {
  brief: string;
  title?: string;
  format?: string;
  platform?: string;
  priority?: string;
  tags?: string[];
  assignedTo?: string;
}

export interface ICreateBrainDumpType<R> extends IMutationProp<R> {
  data: ICreateBrainDumpData;
}

export default function useCreateBrainDump() {
  return useMutation({
    mutationFn: async (params: ICreateBrainDumpType<any>) => {
      const response = await axiosInstance.post(
        '/content/brain-dump',
        params.data,
      );

      return response.data;
    },
    async onSuccess(data, { onSuccess }) {
      await onSuccess?.(data);
    },
    async onError(error: AxiosError<IErrorResponse>, { onError }) {
      await onError?.(error);
    },
  });
}
