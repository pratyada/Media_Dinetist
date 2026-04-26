import { Grid, Stack, Typography } from '@mui/material';
import { Dispatch, ReactNode, SetStateAction } from 'react';
import { ICustomModal } from 'src/@core/utils/types';
import CustomButton from '../../mui/Button';
import CustomModal from '../../mui/Modal';

export interface IConfirmationModal
  extends ICustomModal<{
    okText?: ReactNode;
    cancelText?: ReactNode;
    onOk: () => Promise<void> | void;
    onOkLoading?: boolean;
    onCancel: () => Promise<void> | void;
    title: ReactNode;
    message?: ReactNode;
  }> {}

export default function ConfirmationModal({
  modal,
  setModal,
}: {
  modal: IConfirmationModal;
  setModal: Dispatch<SetStateAction<IConfirmationModal>>;
}) {
  return (
    <CustomModal
      open={modal.open}
      onClose={() =>
        setModal({
          open: false,
        })
      }
      customTitle={modal.data?.title ?? 'Confirm Action'}
      sx={{
        width: '25%',
      }}
    >
      <Grid container gap={6} sx={{ p: 5 }}>
        <Grid item xs={12}>
          <Typography textAlign="center">
            {modal.data?.message ?? 'Are you sure?'}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack flexDirection="row" gap={4} justifyContent="center">
            <CustomButton
              type="submit"
              variant="contained"
              loading={modal.data?.onOkLoading}
              onClick={async () => {
                await modal.data?.onOk?.();
              }}
            >
              {modal.data?.okText ?? 'Ok'}
            </CustomButton>
            <CustomButton
              type="submit"
              onClick={async () => {
                await modal.data?.onCancel?.();
              }}
            >
              {modal.data?.cancelText ?? 'Cancel'}
            </CustomButton>
          </Stack>
        </Grid>
      </Grid>
    </CustomModal>
  );
}
