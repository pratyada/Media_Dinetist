import { Grid } from '@mui/material';
import { Form, Formik } from 'formik';
import { Dispatch, SetStateAction } from 'react';
import toast from 'react-hot-toast';
import { DROPDOWN_TYPES } from 'src/@core/utils/constant';
import { ICustomModal } from 'src/@core/utils/types';
import useAddValueToDropdown from 'src/hooks/mutation/dropdown/useAddValueToDropdown';
import CustomButton from '../../mui/Button';
import CustomModal from '../../mui/Modal';
import CustomTextField from '../../mui/TextField';

export interface IDropdownModal
  extends ICustomModal<{
    type: keyof typeof DROPDOWN_TYPES;
  }> {}

export default function DropdownModal({
  dropdownModal,
  setDropdownModal,
}: {
  dropdownModal: IDropdownModal;
  setDropdownModal: Dispatch<SetStateAction<IDropdownModal>>;
}) {
  const { mutate: addValueToDropdown, isPending: addValueToDropdownLoading } =
    useAddValueToDropdown();

  if (!dropdownModal.data?.type) {
    return null;
  }

  return (
    <CustomModal
      open={dropdownModal.open}
      onClose={() =>
        setDropdownModal({
          open: false,
        })
      }
      customTitle={`Create ${DROPDOWN_TYPES[dropdownModal.data.type]}`}
      sx={{
        width: '25%',
      }}
    >
      <Formik
        initialValues={{
          name: '',
          type: DROPDOWN_TYPES[dropdownModal.data.type],
        }}
        onSubmit={(values) => {
          addValueToDropdown({
            data: values,
            onSuccess: () => {
              dropdownModal.fn?.onSuccess?.();
              setDropdownModal({ open: false });
            },
            onError: (err) => {
              dropdownModal.fn?.onError?.();
              toast.error(err.response?.data?.message ?? err.message ?? err);
            },
          });
        }}
      >
        {({ handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <Grid container gap={4}>
              <Grid item xs={12}>
                <CustomTextField name="name" label="Name" />
              </Grid>
              <Grid item xs={12}>
                <CustomButton
                  type="submit"
                  variant="contained"
                  loading={addValueToDropdownLoading}
                >
                  Add
                </CustomButton>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>
    </CustomModal>
  );
}
