// ** React Imports
import { ReactNode, createContext, useEffect, useState } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** Config
import authConfig from 'src/configs/auth';

// ** Types
import { UserDataType } from 'src/@core/utils/types';
import { axiosInstance } from 'src/configs/api';
import { AuthValuesType, ErrCallbackType, LoginParams } from './types';

// ** Defaults
const defaultProvider: AuthValuesType = {
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  isInitialized: false,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  setIsInitialized: () => Boolean,
  register: () => Promise.resolve(),
};

const AuthContext = createContext(defaultProvider);

type Props = {
  children: ReactNode;
};

const AuthProvider = ({ children }: Props) => {
  // ** States
  const [user, setUser] = useState<UserDataType | null>(defaultProvider.user);
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading);
  const [isInitialized, setIsInitialized] = useState<boolean>(
    defaultProvider.isInitialized,
  );

  // ** Hooks
  const router = useRouter();

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      setIsInitialized(true);
      setLoading(true);
      await axiosInstance
        .get(authConfig.meEndpoint)
        .then(async (response) => {
          setLoading(false);

          setUser({ ...response.data.data });
        })
        .catch((err) => {
          localStorage.removeItem('userData');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('accessToken');
          setUser(null);
          setLoading(false);
        });
    };
    initAuth();
  }, []);

  const handleLogin = (
    params: LoginParams,
    errorCallback?: ErrCallbackType,
  ) => {
    axiosInstance
      .post(
        authConfig.loginEndpoint,
        {
          username: params.email,
          password: params.password,
          slug: params.slug,
        },
        {
          headers: {
            publicApi: true,
          },
        },
      )
      .then(async (res) => {
        localStorage.setItem(authConfig.storageTokenKeyName, res.data.token);
        const returnUrl = router.query.returnUrl;
        setUser({ ...res.data.user });
        localStorage.setItem('userData', JSON.stringify(res.data.user));
        const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/';
        router.replace(redirectURL as string);
      })
      .catch((err) => {
        if (errorCallback)
          errorCallback(err.response?.data?.message ?? err.message ?? err);
      });
  };

  const handleLogout = () => {
    setUser(null);
    setIsInitialized(false);
    window.localStorage.removeItem('userData');
    window.localStorage.removeItem(authConfig.storageTokenKeyName);
    router.push('/login');
    window.location.reload();
  };

  // const handleRegister = (params: RegisterParams, errorCallback?: ErrCallbackType) => {
  //   axiosInstance
  //     .post(authConfig.registerEndpoint, params)
  //     .then(res => {
  //       if (res.data.error) {
  //         if (errorCallback) errorCallback(res.data.error)
  //       } else {
  //         handleLogin({ email: params.email, password: params.password })
  //       }
  //     })
  //     .catch((err: { [key: string]: string }) => (errorCallback ? errorCallback(err) : null))
  // }

  const values = {
    user,
    loading,
    setUser,
    setLoading,
    isInitialized,
    setIsInitialized,
    login: handleLogin,
    logout: handleLogout,
    register: () => {},
  };

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
