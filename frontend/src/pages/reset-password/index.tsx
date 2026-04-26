// ** React Imports
import { ChangeEvent, MouseEvent, ReactNode, useState } from 'react';

// ** Next Imports
import Link from 'next/link';

// ** MUI Components
import Box, { BoxProps } from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography, { TypographyProps } from '@mui/material/Typography';
import { styled, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// ** Icons Imports
import ChevronLeft from 'mdi-material-ui/ChevronLeft';
import EyeOffOutline from 'mdi-material-ui/EyeOffOutline';
import EyeOutline from 'mdi-material-ui/EyeOutline';

// ** Configs
import themeConfig from 'src/configs/themeConfig';

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout';

// ** Hooks
import { useSettings } from 'src/@core/hooks/useSettings';

// ** Demo Imports
import { yupResolver } from '@hookform/resolvers/yup';
import { FormHelperText } from '@mui/material';
import { useRouter } from 'next/router';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import useResetPassword from 'src/hooks/mutation/auth/password/useResetPassword';
import FooterIllustrationsV2 from 'src/views/pages/auth/FooterIllustrationsV2';
import * as yup from 'yup';

interface State {
  newPassword: string;
  showNewPassword: boolean;
  confirmNewPassword: string;
  showConfirmNewPassword: boolean;
}

// ** Styled Components
const ResetPasswordIllustrationWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  padding: theme.spacing(20),
  paddingRight: '0 !important',
  [theme.breakpoints.down('lg')]: {
    padding: theme.spacing(10),
  },
}));

const ResetPasswordIllustration = styled('img')(({ theme }) => ({
  maxWidth: '48rem',
  [theme.breakpoints.down('lg')]: {
    maxWidth: '35rem',
  },
}));

const TreeIllustration = styled('img')(({ theme }) => ({
  left: '2.187rem',
  bottom: '1.625rem',
  position: 'absolute',
  [theme.breakpoints.down('lg')]: {
    left: 0,
    bottom: 0,
  },
}));

const RightWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  width: '100%',
  [theme.breakpoints.up('md')]: {
    maxWidth: 450,
  },
}));

const BoxWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  [theme.breakpoints.down('xl')]: {
    width: '100%',
  },
  [theme.breakpoints.down('md')]: {
    maxWidth: 400,
  },
}));

const TypographyStyled = styled(Typography)<TypographyProps>(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(1.5),
  [theme.breakpoints.down('md')]: { mt: theme.spacing(8) },
}));

const LinkStyled = styled('a')(({ theme }) => ({
  display: 'flex',
  fontSize: '0.875rem',
  alignItems: 'center',
  textDecoration: 'none',
  justifyContent: 'center',
  color: theme.palette.primary.main,
}));

const ResetPassword = () => {
  // ** States
  const [values, setValues] = useState<State>({
    newPassword: '',
    showNewPassword: false,
    confirmNewPassword: '',
    showConfirmNewPassword: false,
  });

  // ** Hooks
  const theme = useTheme();
  const { settings } = useSettings();
  const router = useRouter();
  const { mutate: resetPassword, isPending: resetPasswordLoading } =
    useResetPassword();

  // ** Vars
  const { skin } = settings;
  const hidden = useMediaQuery(theme.breakpoints.down('md'));

  const {
    control,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onBlur',
    resolver: yupResolver(
      yup.object({
        password: yup
          .string()
          .trim()
          .required('Email is required')
          .matches(
            /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
            'Should have one uppercase, one lowercase, one digit, one special character with atleast 8 characters',
          ),
        confirmPassword: yup
          .string()
          .trim()
          .required('Email is required')
          .oneOf([yup.ref('password'), ''], 'Password should match'),
      }),
    ),
  });

  // Handle New Password
  const handleNewPasswordChange =
    (prop: keyof State) => (event: ChangeEvent<HTMLInputElement>) => {
      setValues({ ...values, [prop]: event.target.value });
    };
  const handleClickShowNewPassword = () => {
    setValues({ ...values, showNewPassword: !values.showNewPassword });
  };
  const handleMouseDownNewPassword = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  // Handle Confirm New Password
  const handleConfirmNewPasswordChange =
    (prop: keyof State) => (event: ChangeEvent<HTMLInputElement>) => {
      setValues({ ...values, [prop]: event.target.value });
    };
  const handleClickShowConfirmNewPassword = () => {
    setValues({
      ...values,
      showConfirmNewPassword: !values.showConfirmNewPassword,
    });
  };
  const handleMouseDownConfirmNewPassword = (
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
  };

  const imageSource =
    skin === 'bordered'
      ? 'auth-v2-reset-password-illustration-bordered'
      : 'auth-v2-reset-password-illustration';

  return (
    <Box className="content-right">
      {!hidden ? (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ResetPasswordIllustrationWrapper>
            <ResetPasswordIllustration
              alt="reset-password-illustration"
              src={`/images/pages/${imageSource}-${theme.palette.mode}.png`}
            />
          </ResetPasswordIllustrationWrapper>
          <FooterIllustrationsV2
            image={
              <TreeIllustration alt="tree" src="/images/pages/tree-3.png" />
            }
          />
        </Box>
      ) : null}
      <RightWrapper
        sx={
          skin === 'bordered' && !hidden
            ? { borderLeft: `1px solid ${theme.palette.divider}` }
            : {}
        }
      >
        <Box
          sx={{
            p: 12,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'background.paper',
          }}
        >
          <BoxWrapper>
            <Box
              sx={{
                top: 30,
                left: 40,
                display: 'flex',
                position: 'absolute',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width={35}
                height={29}
                version="1.1"
                viewBox="0 0 30 23"
                xmlns="http://www.w3.org/2000/svg"
                xmlnsXlink="http://www.w3.org/1999/xlink"
              >
                <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                  <g
                    id="Artboard"
                    transform="translate(-95.000000, -51.000000)"
                  >
                    <g id="logo" transform="translate(95.000000, 50.000000)">
                      <path
                        id="Combined-Shape"
                        fill={theme.palette.primary.main}
                        d="M30,21.3918362 C30,21.7535219 29.9019196,22.1084381 29.7162004,22.4188007 C29.1490236,23.366632 27.9208668,23.6752135 26.9730355,23.1080366 L26.9730355,23.1080366 L23.714971,21.1584295 C23.1114106,20.7972624 22.7419355,20.1455972 22.7419355,19.4422291 L22.7419355,19.4422291 L22.741,12.7425689 L15,17.1774194 L7.258,12.7425689 L7.25806452,19.4422291 C7.25806452,20.1455972 6.88858935,20.7972624 6.28502902,21.1584295 L3.0269645,23.1080366 C2.07913318,23.6752135 0.850976404,23.366632 0.283799571,22.4188007 C0.0980803893,22.1084381 2.0190442e-15,21.7535219 0,21.3918362 L0,3.58469444 L0.00548573643,3.43543209 L0.00548573643,3.43543209 L0,3.5715689 C3.0881846e-16,2.4669994 0.8954305,1.5715689 2,1.5715689 C2.36889529,1.5715689 2.73060353,1.67359571 3.04512412,1.86636639 L15,9.19354839 L26.9548759,1.86636639 C27.2693965,1.67359571 27.6311047,1.5715689 28,1.5715689 C29.1045695,1.5715689 30,2.4669994 30,3.5715689 L30,3.5715689 Z"
                      />
                      <polygon
                        id="Rectangle"
                        opacity="0.077704"
                        fill={theme.palette.common.black}
                        points="0 8.58870968 7.25806452 12.7505183 7.25806452 16.8305646"
                      />
                      <polygon
                        id="Rectangle"
                        opacity="0.077704"
                        fill={theme.palette.common.black}
                        points="0 8.58870968 7.25806452 12.6445567 7.25806452 15.1370162"
                      />
                      <polygon
                        id="Rectangle"
                        opacity="0.077704"
                        fill={theme.palette.common.black}
                        points="22.7419355 8.58870968 30 12.7417372 30 16.9537453"
                        transform="translate(26.370968, 12.771227) scale(-1, 1) translate(-26.370968, -12.771227) "
                      />
                      <polygon
                        id="Rectangle"
                        opacity="0.077704"
                        fill={theme.palette.common.black}
                        points="22.7419355 8.58870968 30 12.6409734 30 15.2601969"
                        transform="translate(26.370968, 11.924453) scale(-1, 1) translate(-26.370968, -11.924453) "
                      />
                      <path
                        id="Rectangle"
                        fillOpacity="0.15"
                        fill={theme.palette.common.white}
                        d="M3.04512412,1.86636639 L15,9.19354839 L15,9.19354839 L15,17.1774194 L0,8.58649679 L0,3.5715689 C3.0881846e-16,2.4669994 0.8954305,1.5715689 2,1.5715689 C2.36889529,1.5715689 2.73060353,1.67359571 3.04512412,1.86636639 Z"
                      />
                      <path
                        id="Rectangle"
                        fillOpacity="0.35"
                        fill={theme.palette.common.white}
                        transform="translate(22.500000, 8.588710) scale(-1, 1) translate(-22.500000, -8.588710) "
                        d="M18.0451241,1.86636639 L30,9.19354839 L30,9.19354839 L30,17.1774194 L15,8.58649679 L15,3.5715689 C15,2.4669994 15.8954305,1.5715689 17,1.5715689 C17.3688953,1.5715689 17.7306035,1.67359571 18.0451241,1.86636639 Z"
                      />
                    </g>
                  </g>
                </g>
              </svg>
              <Typography
                variant="h6"
                sx={{
                  ml: 3,
                  lineHeight: 1,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  fontSize: '1.5rem !important',
                }}
              >
                {themeConfig.templateName}
              </Typography>
            </Box>
            <Box sx={{ mb: 6 }}>
              <TypographyStyled variant="h5">
                Reset Password 🔓
              </TypographyStyled>
              <Typography variant="body2">
                Your new password must be different from previously used
                passwords
              </Typography>
            </Box>
            <form
              noValidate
              autoComplete="off"
              onSubmit={handleSubmit((values) => {
                resetPassword({
                  data: {
                    token: router.query.token as string,
                    password: values.password,
                    confirmPassword: values.confirmPassword,
                  },
                  onSuccess: async (res) => {
                    toast.success(res.message);
                    router.replace('/login');
                  },
                  onError: async (err) => {
                    toast.error(
                      err.response?.data?.message ?? err.message ?? err,
                    );
                  },
                });
              })}
            >
              <FormControl fullWidth sx={{ mb: 4 }}></FormControl>
              <FormControl sx={{ display: 'flex', mb: 4 }}>
                <InputLabel htmlFor="auth-reset-password-v2-new-password">
                  New Password
                </InputLabel>
                <Controller
                  name="password"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <OutlinedInput
                      autoFocus
                      label="New Password"
                      id="auth-reset-password-v2-new-password"
                      type={values.showNewPassword ? 'text' : 'password'}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.password)}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            onClick={handleClickShowNewPassword}
                            aria-label="toggle password visibility"
                            onMouseDown={handleMouseDownNewPassword}
                          >
                            {values.showNewPassword ? (
                              <EyeOutline />
                            ) : (
                              <EyeOffOutline />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                  )}
                />
                {errors.password && (
                  <FormHelperText sx={{ color: 'error.main' }}>
                    {errors.password.message}
                  </FormHelperText>
                )}
              </FormControl>
              <FormControl sx={{ display: 'flex', mb: 4 }}>
                <InputLabel htmlFor="auth-reset-password-v2-confirm-password">
                  Confirm Password
                </InputLabel>
                <Controller
                  name="confirmPassword"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <OutlinedInput
                      autoFocus
                      label="Confirm Password"
                      id="auth-reset-password-v2-confirm-password"
                      type={values.showConfirmNewPassword ? 'text' : 'password'}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.confirmPassword)}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            onClick={handleClickShowConfirmNewPassword}
                            aria-label="toggle password visibility"
                            onMouseDown={handleMouseDownConfirmNewPassword}
                          >
                            {values.showConfirmNewPassword ? (
                              <EyeOutline />
                            ) : (
                              <EyeOffOutline />
                            )}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                  )}
                />
                {errors.confirmPassword && (
                  <FormHelperText sx={{ color: 'error.main' }}>
                    {errors.confirmPassword.message}
                  </FormHelperText>
                )}
              </FormControl>
              <CustomButton
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                sx={{ mb: 5.25 }}
                loading={resetPasswordLoading}
              >
                Set New Password
              </CustomButton>
              <Typography
                variant="body2"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Link legacyBehavior passHref href="/pages/auth/login-v2">
                  <LinkStyled>
                    <ChevronLeft />
                    <span>Back to login</span>
                  </LinkStyled>
                </Link>
              </Typography>
            </form>
          </BoxWrapper>
        </Box>
      </RightWrapper>
    </Box>
  );
};

ResetPassword.getLayout = (page: ReactNode) => (
  <BlankLayout>{page}</BlankLayout>
);

ResetPassword.guestGuard = true;

export default ResetPassword;
