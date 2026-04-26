import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IProcessBrainDumpData {
  text: string;
  socialAccountId?: string;
}

export interface IProcessBrainDumpType<R> extends IMutationProp<R> {
  data: IProcessBrainDumpData;
}

export default function useProcessBrainDump() {
  return useMutation({
    mutationFn: async (params: IProcessBrainDumpType<any>) => {
      const response = await axiosInstance.post(
        '/content-brain/process-brain-dump',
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
