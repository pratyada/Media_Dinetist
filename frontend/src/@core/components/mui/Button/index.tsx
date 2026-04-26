import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { forwardRef } from 'react';

const CustomButton = forwardRef<
  any,
  ButtonProps & {
    loading?: boolean;
  }
>(({ loading, children, sx, ...props }, ref) => {
  return (
    <Button
      ref={ref}
      disabled={loading}
      sx={{
        transition: 'all 0.3s ease-in-out',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        ...sx,
      }}
      {...props}
    >
      {loading && <CircularProgress size={15} color="inherit" />}
      {children}
    </Button>
  );
});

CustomButton.displayName = 'CustomButton';

export default CustomButton;
