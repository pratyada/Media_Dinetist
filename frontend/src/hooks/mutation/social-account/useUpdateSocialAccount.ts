import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';

export interface IUpdateSocialAccountData {
  label?: string;
  description?: string;
  tone?: string;
  theme?: string;
  contentTemplate?: string;
  targetAudience?: string;
  defaultHashtags?: string[];
  brandVoice?: string;
}

export interface IUpdateSocialAccountType<R> extends IMutationProp<R> {
  id: string;
  data: IUpdateSocialAccountData;
}

export default function useUpdateSocialAccount() {
  return useMutation({
    mutationFn: async (params: IUpdateSocialAccountType<any>) => {
      const response = await axiosInstance.patch(
        `/social-account/${params.id}`,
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
