// ** React Imports
import { ReactNode } from 'react';

// ** Next Imports
import Link from 'next/link';

// ** MUI Components
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

// ** Icons
import ChevronLeft from 'mdi-material-ui/ChevronLeft';

// ** Framer Motion
import { motion } from 'framer-motion';

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout';

// ** Form
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/router';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import useForgotPassword from 'src/hooks/mutation/auth/password/useForgotPassword';
import useFetchPublicPropertyList from 'src/hooks/query/property/useFetchPublicPropertyList';
import * as yup from 'yup';

// ─── Design tokens (matches login page) ──────────────────────────────────────
const NAVY   = '#05080F';
const NAVY2  = '#0C1220';
const GOLD   = '#C9A84C';
const GOLD2  = '#F0D080';
const IVORY  = '#F7F3EC';

function Orbs() {
  return (
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <motion.div
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '-15%', left: '-10%',
          width: 520, height: 520, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.18) 0%, transparent 70%)',
        }}
      />
      <motion.div
        animate={{ x: [0, -50, 30, 0], y: [0, 40, -15, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        style={{
          position: 'absolute', bottom: '10%', right: '-5%',
          width: 320, height: 320, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.1) 0%, transparent 70%)',
        }}
      />
    </Box>
  );
}

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: 'rgba(255,255,255,0.04)',
    '& fieldset': { borderColor: 'rgba(201,168,76,0.2)' },
    '&:hover fieldset': { borderColor: 'rgba(201,168,76,0.45)' },
    '&.Mui-focused fieldset': { borderColor: '#C9A84C', borderWidth: 1.5 },
  },
  '& .MuiInputLabel-root': { color: 'rgba(247,243,236,0.45)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#C9A84C' },
  '& .MuiOutlinedInput-input': { color: '#F7F3EC' },
  '& .MuiSvgIcon-root': { color: 'rgba(247,243,236,0.5)' },
};

const ForgotPassword = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { mutate: forgotPassword, isPending: forgotPasswordLoading } = useForgotPassword();
  const router = useRouter();
  const { data: properties = [], isLoading: propertiesLoading } = useFetchPublicPropertyList();

  const { control, setValue, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { username: '', slug: '' },
    mode: 'onSubmit',
    resolver: yupResolver(
      yup.object({
        username: yup.string().trim().email('Must be a valid email').required('Email is required'),
        slug: yup.string().trim().required('Please select a property'),
      }),
    ),
  });

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(145deg, ${NAVY} 0%, ${NAVY2} 60%, #111827 100%)`,
      position: 'relative', overflow: 'hidden',
    }}>
      <Orbs />

      {/* Grid overlay */}
      <Box sx={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      {/* Top accent */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 2, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
      }} />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative', zIndex: 1,
          width: '100%', maxWidth: 420,
          margin: '0 16px',
          background: 'rgba(12,18,32,0.85)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(201,168,76,0.15)',
          borderRadius: 20,
          padding: isMobile ? '32px 24px' : '48px 40px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
        }}
      >
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, justifyContent: 'center' }}>
          <Box sx={{
            width: 36, height: 36, borderRadius: '8px',
            background: `linear-gradient(135deg, ${GOLD}, ${GOLD2})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 20px rgba(201,168,76,0.35)`,
          }}>
            <span style={{ fontSize: 18 }}>🏨</span>
          </Box>
          <Typography sx={{ color: IVORY, fontWeight: 700, fontSize: '1.2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Dinetist
          </Typography>
        </Box>

        {/* Lock icon */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <motion.div
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ display: 'inline-block' }}
          >
            <Typography sx={{ fontSize: '2.5rem', lineHeight: 1 }}>🔒</Typography>
          </motion.div>
        </Box>

        <Typography sx={{ color: IVORY, fontWeight: 700, fontSize: '1.4rem', textAlign: 'center', mb: 0.75 }}>
          Forgot Password?
        </Typography>
        <Typography sx={{ color: 'rgba(247,243,236,0.45)', fontSize: '0.85rem', textAlign: 'center', mb: 4, lineHeight: 1.5 }}>
          Select your property and enter your email — we&apos;ll send you a reset link.
        </Typography>

        <form
          noValidate
          autoComplete="off"
          onSubmit={handleSubmit((data) => {
            forgotPassword({
              data: {
                username: data.username.toLowerCase().trim(),
                slug: data.slug,
              },
              onSuccess: () => {
                toast.success('Success. Please follow instructions sent via mail');
                router.replace('/login');
              },
              onError: (error) => {
                toast.error(error.response?.data?.message ?? error.message ?? error);
              },
            });
          })}
        >
          {/* Property selector */}
          <FormControl fullWidth sx={{ mb: 2.5 }}>
            <Controller
              name="slug"
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange, onBlur } }) => {
                if (!propertiesLoading && properties.length > 0) {
                  return (
                    <Autocomplete
                      options={properties}
                      getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
                      isOptionEqualToValue={(option, val) =>
                        option.slug === (typeof val === 'string' ? val : val.slug)
                      }
                      value={properties.find((p) => p.slug === value) ?? null}
                      onChange={(_, selected) => {
                        setValue('slug', selected?.slug ?? '', { shouldValidate: true });
                      }}
                      onBlur={onBlur}
                      noOptionsText="No properties found"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Select Property"
                          error={Boolean(errors.slug)}
                          placeholder="Search your property..."
                          sx={inputSx}
                        />
                      )}
                    />
                  );
                }
                return (
                  <TextField
                    fullWidth
                    label="Property"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={Boolean(errors.slug)}
                    placeholder="Property identifier"
                    sx={inputSx}
                    InputProps={propertiesLoading ? {
                      endAdornment: (
                        <InputAdornment position="end">
                          <CircularProgress size={16} sx={{ color: GOLD }} />
                        </InputAdornment>
                      ),
                    } : undefined}
                  />
                );
              }}
            />
            {errors.slug && <FormHelperText sx={{ color: '#f87171' }}>{errors.slug.message}</FormHelperText>}
          </FormControl>

          {/* Email */}
          <FormControl fullWidth sx={{ mb: 3.5 }}>
            <Controller
              name="username"
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange, onBlur } }) => (
                <TextField
                  autoFocus
                  label="Email"
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  error={Boolean(errors.username)}
                  placeholder="you@yourproperty.com"
                  sx={inputSx}
                />
              )}
            />
            {errors.username && <FormHelperText sx={{ color: '#f87171' }}>{errors.username.message}</FormHelperText>}
          </FormControl>

          {/* Submit */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <CustomButton
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              loading={forgotPasswordLoading}
              sx={{
                py: 1.5, mb: 3,
                fontWeight: 700, fontSize: '0.9rem',
                letterSpacing: '0.04em', textTransform: 'uppercase',
                borderRadius: '10px',
                background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD2} 100%)`,
                color: '#0A0F1E',
                boxShadow: `0 4px 24px rgba(201,168,76,0.35)`,
                border: 'none',
                '&:hover': {
                  background: `linear-gradient(135deg, ${GOLD2} 0%, ${GOLD} 100%)`,
                  boxShadow: `0 6px 32px rgba(201,168,76,0.5)`,
                },
              }}
            >
              Send Reset Link
            </CustomButton>
          </motion.div>

          {/* Back to login */}
          <Box sx={{ textAlign: 'center' }}>
            <Link legacyBehavior passHref href="/login">
              <Box component="a" sx={{
                display: 'inline-flex', alignItems: 'center', gap: 0.5,
                color: GOLD, fontSize: '0.85rem', textDecoration: 'none', opacity: 0.8,
                '&:hover': { opacity: 1 }, transition: 'opacity 0.2s',
              }}>
                <ChevronLeft sx={{ fontSize: 18 }} />
                Back to login
              </Box>
            </Link>
          </Box>
        </form>
      </motion.div>
    </Box>
  );
};

ForgotPassword.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;
ForgotPassword.guestGuard = true;

export default ForgotPassword;
