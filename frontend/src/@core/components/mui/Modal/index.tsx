import { Box, Grid, IconButton, Modal, ModalProps } from '@mui/material';
import Close from 'mdi-material-ui/Close';
import { ReactNode } from 'react';

export interface ICustomModal extends ModalProps {
  customTitle?: ReactNode;
}

export default function CustomModal({
  children,
  customTitle,
  sx,
  ...props
}: ICustomModal) {
  return (
    <Modal
      {...props}
      sx={{
        overflowY: 'auto',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          maxWidth: '85%',
          bgcolor: 'background.paper',
          border: '2px solid #000',
          boxShadow: 24,
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          ...(sx ?? {}),
        }}
      >
        <Grid container justifyContent="space-between" alignItems="center">
          <Box>{customTitle}</Box>
          <IconButton
            onClick={(e) => {
              props.onClose?.(e, 'escapeKeyDown');
            }}
          >
            <Close />
          </IconButton>
        </Grid>
        {children}
      </Box>
    </Modal>
  );
}
