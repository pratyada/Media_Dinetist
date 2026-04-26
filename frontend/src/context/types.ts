import { UserDataType } from 'src/@core/utils/types';

export type ErrCallbackType = (err: string) => void;

export type LoginParams = {
  email: string;
  password: string;
  slug: string;
};

export type RegisterParams = {
  email: string;
  username: string;
  password: string;
};

export type AuthValuesType = {
  loading: boolean;
  setLoading: (value: boolean) => void;
  logout: () => void;
  isInitialized: boolean;
  user: UserDataType | null;
  setUser: (value: UserDataType | null) => void;
  setIsInitialized: (value: boolean) => void;
  login: (params: LoginParams, errorCallback?: ErrCallbackType) => void;
  register: (params: RegisterParams, errorCallback?: ErrCallbackType) => void;
};
