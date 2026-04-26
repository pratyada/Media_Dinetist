import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

export interface ISocialAccount {
  _id: string;
  platform: string;
  accountName: string;
  accountId: string;
  status: 'active' | 'expired' | 'disconnected';
  tokenExpiresAt: string;
  createdAt: string;
  // Brand config
  label?: string;
  description?: string;
  tone?: string;
  theme?: string;
  contentTemplate?: string;
  targetAudience?: string;
  defaultHashtags?: string[];
  brandVoice?: string;
}

export default function useFetchSocialAccounts() {
  return useQuery({
    queryKey: [QUERY_KEYS.SOCIAL_ACCOUNT.FETCH_LIST],
    queryFn: async () => {
      const response = await axiosInstance.get<{ data: ISocialAccount[] }>(
        '/social-account',
      );

      return response.data.data;
    },
  });
}
