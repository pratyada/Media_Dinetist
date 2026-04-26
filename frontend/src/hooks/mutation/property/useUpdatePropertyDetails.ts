import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IErrorResponse, IMutationProp } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { IPropertyDetails } from 'src/hooks/query/property/useFetchPropertyDetails';

export interface IUpdatePropertyDetails<R> extends IMutationProp<R> {
  data: Partial<IPropertyDetails> & {
    companyLogoFile?: File;
  };
}

export interface IUpdatePropertyDetailsResponse {
  message: string;
}

export default function useUpdatePropertyDetails() {
  return useMutation({
    mutationFn: async (
      data: IUpdatePropertyDetails<IUpdatePropertyDetailsResponse>,
    ) => {
      const formData = new FormData();
      for (const key in data.data) {
        if (key === 'companyLogoFile' && data.data.companyLogoFile) {
          formData.append('companyLogoFile', data.data.companyLogoFile);
        } else if (key === 'marketingEmails' && data.data.marketingEmails) {
          (data.data.marketingEmails ?? []).forEach((email) => {
            formData.append('marketingEmails[]', email);
          });
        } else {
          formData.append(
            key,
            data.data[key as keyof IPropertyDetails] as string,
          );
        }
      }

      const res = await axiosInstance.patch<IUpdatePropertyDetailsResponse>(
        '/property',
        formData,
      );

      return res.data;
    },
    onSuccess: async (res, { onSuccess }) => {
      await onSuccess?.(res);
    },
    onError: async (error: AxiosError<IErrorResponse>, { onError }) => {
      await onError?.(error);
    },
  });
}
