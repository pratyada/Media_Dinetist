import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IAutoDraftData {
  socialAccountId?: string;
  additionalContext?: string;
}

export interface IAutoDraftType<R> extends IMutationProp<R> {
  ideaId: string;
  data: IAutoDraftData;
}

export default function useAutoDraft() {
  return useMutation({
    mutationFn: async (params: IAutoDraftType<any>) => {
      const response = await axiosInstance.post(
        `/content-brain/auto-draft/${params.ideaId}`,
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
