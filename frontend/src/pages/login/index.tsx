// ** React Imports
import { ReactNode, useState } from 'react';

// ** Next Imports
import Link from 'next/link';

// ** MUI Components
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

// ** Icons
import EyeOffOutline from 'mdi-material-ui/EyeOffOutline';
import EyeOutline from 'mdi-material-ui/EyeOutline';

// ** Framer Motion
import { motion, AnimatePresence } from 'framer-motion';

// ** Form
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// ** Hooks & Config
import { useSettings } from 'src/@core/hooks/useSettings';
import { useAuth } from 'src/hooks/useAuth';
import useFetchPublicPropertyList from 'src/hooks/query/property/useFetchPublicPropertyList';
import BlankLayout from 'src/@core/layouts/BlankLayout';
import toast from 'react-hot-toast';

// ─── Design tokens ────────────────────────────────────────────────────────────
const NAVY   = '#05080F';
const NAVY2  = '#0C1220';
const GOLD   = '#C9A84C';
const GOLD2  = '#F0D080';
const IVORY  = '#F7F3EC';
const GLASS  = 'rgba(255,255,255,0.06)';

// ─── Feature cards data ───────────────────────────────────────────────────────
const FEATURES = [
  { icon: '🏨', title: 'Smart Bookings', desc: 'Calendar, drag-to-book, multi-room in one click' },
  { icon: '📊', title: 'Revenue Intelligence', desc: 'Walk-in + F&B + stay, all in one dashboard' },
  { icon: '👥', title: 'Guest CRM', desc: 'Profiles, loyalty, top-spender analytics' },
  { icon: '🍽️', title: 'F&B Operations', desc: 'Menu, orders, and kitchen flow integrated' },
];

const STATS = [
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '< 1s',  label: 'Page load' },
  { value: '24/7',  label: 'Support' },
];

// ─── Animation variants ───────────────────────────────────────────────────────
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, duration: 0.55, ease: EASE_OUT },
  }),
};

const slideRight = {
  hidden: { opacity: 0, x: 60 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } },
};

// ─── Schema ───────────────────────────────────────────────────────────────────
const schema = yup.object().shape({
  email:    yup.string().email().required(),
  password: yup.string().min(5).required(),
  slug:     yup.string().trim().required(),
});

interface FormData { email: string; password: string; slug: string; }

// ─── Animated orb background ──────────────────────────────────────────────────
function Orbs() {
  return (
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* Large slow orb — top-left */}
      <motion.div
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '-15%', left: '-10%',
          width: 520, height: 520, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.18) 0%, transparent 70%)',
        }}
      />
      {/* Medium orb — center right */}
      <motion.div
        animate={{ x: [0, -50, 30, 0], y: [0, 40, -15, 0], scale: [1, 0.92, 1.05, 1] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        style={{
          position: 'absolute', top: '30%', right: '-5%',
          width: 380, height: 380, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%)',
        }}
      />
      {/* Small bright orb — bottom center */}
      <motion.div
        animate={{ x: [0, 25, -40, 0], y: [0, -20, 35, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 7 }}
        style={{
          position: 'absolute', bottom: '5%', left: '30%',
          width: 260, height: 260, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(240,208,128,0.1) 0%, transparent 65%)',
        }}
      />
    </Box>
  );
}

// ─── Feature card ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, index }: { icon: string; title: string; desc: string; index: number }) {
  return (
    <motion.div custom={index} variants={fadeUp} initial="hidden" animate="show">
      <motion.div
        whileHover={{ scale: 1.03, y: -3 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        style={{
          background: GLASS,
          border: '1px solid rgba(201,168,76,0.18)',
          borderRadius: 12,
          padding: '14px 16px',
          backdropFilter: 'blur(12px)',
          cursor: 'default',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
        }}
      >
        <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>{icon}</span>
        <div>
          <div style={{ color: GOLD2, fontWeight: 600, fontSize: 13, marginBottom: 2, letterSpacing: '0.02em' }}>{title}</div>
          <div style={{ color: 'rgba(247,243,236,0.55)', fontSize: 12, lineHeight: 1.4 }}>{desc}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const auth   = useAuth();
  const theme  = useTheme();
  const { settings } = useSettings();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { data: properties = [], isLoading: propertiesLoading } = useFetchPublicPropertyList();

  const { control, setValue, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: { password: '', email: '', slug: '' },
    mode: 'onSubmit',
    resolver: yupResolver(schema),
  });

  const onSubmit = (data: FormData) => {
    auth.login({ email: data.email.toLowerCase().trim(), password: data.password, slug: data.slug }, (err) => {
      toast.error(err);
    });
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: NAVY, fontFamily: '"Inter", sans-serif' }}>

      {/* ─── LEFT HERO PANEL ──────────────────────────────────────── */}
      {!isMobile && (
        <Box sx={{
          flex: 1, position: 'relative', overflow: 'hidden',
          background: `linear-gradient(145deg, ${NAVY} 0%, ${NAVY2} 60%, #111827 100%)`,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          px: { md: 6, lg: 8 }, py: 6,
        }}>
          <Orbs />

          {/* Subtle grid overlay */}
          <Box sx={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }} />

          {/* Golden top accent line */}
          <Box sx={{
            position: 'absolute', top: 0, left: 0, right: 0,
            height: 2, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
          }} />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            style={{ position: 'relative', zIndex: 1, maxWidth: 520 }}
          >
            {/* Logo */}
            <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 5 }}>
                <Box sx={{
                  width: 40, height: 40, borderRadius: '10px',
                  background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD2} 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 24px rgba(201,168,76,0.4)`,
                  flexShrink: 0,
                }}>
                  <span style={{ fontSize: 20, lineHeight: 1 }}>🏨</span>
                </Box>
                <Typography sx={{
                  color: IVORY, fontWeight: 700, fontSize: '1.35rem',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  fontFamily: '"Inter", sans-serif',
                }}>
                  Dinetist
                </Typography>
              </Box>
            </motion.div>

            {/* Hero headline */}
            <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show">
              <Typography sx={{
                color: IVORY, fontWeight: 700,
                fontSize: { md: '2rem', lg: '2.5rem' },
                lineHeight: 1.2, mb: 1.5,
                fontFamily: '"Inter", sans-serif',
              }}>
                Intelligence at the heart
                <br />
                <Box component="span" sx={{
                  background: `linear-gradient(90deg, ${GOLD}, ${GOLD2})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  of every stay.
                </Box>
              </Typography>
            </motion.div>

            <motion.div custom={2} variants={fadeUp} initial="hidden" animate="show">
              <Typography sx={{
                color: 'rgba(247,243,236,0.55)', fontSize: '0.95rem',
                lineHeight: 1.6, mb: 4, maxWidth: 420,
              }}>
                All-in-one hotel & restaurant CRM — bookings, revenue, guest profiles, and F&B operations in one beautiful platform.
              </Typography>
            </motion.div>

            {/* Feature grid */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 4 }}>
              {FEATURES.map((f, i) => (
                <FeatureCard key={f.title} {...f} index={i + 3} />
              ))}
            </Box>

            {/* Stats row */}
            <motion.div custom={7} variants={fadeUp} initial="hidden" animate="show">
              <Box sx={{
                display: 'flex', gap: 3, pt: 3,
                borderTop: '1px solid rgba(201,168,76,0.15)',
              }}>
                {STATS.map((s) => (
                  <Box key={s.label}>
                    <Typography sx={{ color: GOLD2, fontWeight: 700, fontSize: '1.1rem', lineHeight: 1 }}>
                      {s.value}
                    </Typography>
                    <Typography sx={{ color: 'rgba(247,243,236,0.4)', fontSize: '0.7rem', mt: 0.3, letterSpacing: '0.04em' }}>
                      {s.label}
                    </Typography>
                  </Box>
                ))}
                <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {[...Array(5)].map((_, i) => (
                      <motion.div key={i}
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.25 }}
                      >
                        <Typography sx={{ color: GOLD, fontSize: '0.85rem' }}>★</Typography>
                      </motion.div>
                    ))}
                  </Box>
                  <Typography sx={{ color: 'rgba(247,243,236,0.4)', fontSize: '0.7rem', ml: 1 }}>
                    Hospitality-grade
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          </motion.div>
        </Box>
      )}

      {/* ─── RIGHT LOGIN PANEL ────────────────────────────────────── */}
      <motion.div
        variants={slideRight}
        initial="hidden"
        animate="show"
        style={{
          width: isMobile ? '100%' : 460,
          minWidth: isMobile ? 'unset' : 420,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          background: isMobile
            ? NAVY
            : 'linear-gradient(180deg, #0C1220 0%, #080D18 100%)',
          borderLeft: isMobile ? 'none' : '1px solid rgba(201,168,76,0.12)',
        }}
      >
        {/* Mobile orbs */}
        {isMobile && <Orbs />}

        <Box sx={{
          px: { xs: 4, sm: 6 }, py: 6,
          position: 'relative', zIndex: 1,
          maxWidth: 400, mx: 'auto', width: '100%',
        }}>
          {/* Mobile logo */}
          {isMobile && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 5, justifyContent: 'center' }}>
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
            </motion.div>
          )}

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Typography sx={{ color: IVORY, fontWeight: 700, fontSize: '1.5rem', mb: 0.75, lineHeight: 1.2 }}>
              Welcome back
            </Typography>
            <Typography sx={{ color: 'rgba(247,243,236,0.45)', fontSize: '0.875rem', mb: 4 }}>
              Sign in to your property dashboard
            </Typography>
          </motion.div>

          {/* Form */}
          <motion.form
            noValidate
            autoComplete="off"
            onSubmit={handleSubmit(onSubmit)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            {/* Property selector */}
            <Box sx={{ mb: 2.5 }}>
              <Controller
                name="slug"
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => {
                  if (!propertiesLoading && properties.length > 0) {
                    return (
                      <Autocomplete
                        options={properties}
                        getOptionLabel={(o) => typeof o === 'string' ? o : o.name}
                        isOptionEqualToValue={(o, v) => o.slug === (typeof v === 'string' ? v : v.slug)}
                        value={properties.find((p) => p.slug === value) ?? null}
                        onChange={(_, sel) => setValue('slug', sel?.slug ?? '', { shouldValidate: true })}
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
              {errors.slug && <FormHelperText sx={{ color: '#f87171', mt: 0.5 }}>{errors.slug.message}</FormHelperText>}
            </Box>

            {/* Email */}
            <Box sx={{ mb: 2.5 }}>
              <Controller
                name="email"
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextField
                    fullWidth
                    autoFocus
                    label="Email"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={Boolean(errors.email)}
                    placeholder="you@yourproperty.com"
                    sx={inputSx}
                  />
                )}
              />
              {errors.email && <FormHelperText sx={{ color: '#f87171', mt: 0.5 }}>{errors.email.message}</FormHelperText>}
            </Box>

            {/* Password */}
            <Box sx={{ mb: 3.5 }}>
              <FormControl fullWidth error={Boolean(errors.password)}>
                <InputLabel htmlFor="login-password" sx={labelSx}>Password</InputLabel>
                <Controller
                  name="password"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <OutlinedInput
                      id="login-password"
                      value={value}
                      onBlur={onBlur}
                      label="Password"
                      onChange={onChange}
                      error={Boolean(errors.password)}
                      type={showPassword ? 'text' : 'password'}
                      sx={inputSx}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => setShowPassword(!showPassword)}
                            sx={{ color: 'rgba(247,243,236,0.4)', '&:hover': { color: GOLD } }}
                          >
                            {showPassword ? <EyeOutline /> : <EyeOffOutline />}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                  )}
                />
                {errors.password && <FormHelperText sx={{ color: '#f87171' }}>{errors.password.message}</FormHelperText>}
              </FormControl>
            </Box>

            {/* Forgot password */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
              <Link legacyBehavior passHref href="/forgot-password">
                <Box component="a" sx={{
                  color: GOLD, fontSize: '0.8rem', textDecoration: 'none', opacity: 0.85,
                  '&:hover': { opacity: 1, textDecoration: 'underline' },
                  transition: 'opacity 0.2s',
                }}>
                  Forgot Password?
                </Box>
              </Link>
            </Box>

            {/* Submit button */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                sx={{
                  py: 1.5,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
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
                Sign In
              </Button>
            </motion.div>
          </motion.form>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <Typography sx={{
              color: 'rgba(247,243,236,0.2)', fontSize: '0.7rem',
              textAlign: 'center', mt: 5, letterSpacing: '0.03em',
            }}>
              © {new Date().getFullYear()} Dinetist · Hospitality Intelligence Platform
            </Typography>
          </motion.div>
        </Box>
      </motion.div>
    </Box>
  );
};

// ─── Dark-themed MUI input styles ─────────────────────────────────────────────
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
  '& .MuiAutocomplete-popupIndicator': { color: 'rgba(247,243,236,0.5)' },
};

const labelSx = {
  color: 'rgba(247,243,236,0.45)',
  '&.Mui-focused': { color: '#C9A84C' },
};

LoginPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;
LoginPage.guestGuard = true;

export default LoginPage;
