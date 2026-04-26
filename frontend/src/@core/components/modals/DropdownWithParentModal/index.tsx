import { Box, Button, Grid, Typography } from '@mui/material';
import { Form, Formik } from 'formik';
import { Dispatch, SetStateAction, useState } from 'react';
import toast from 'react-hot-toast';
import { DROPDOWN_TYPES } from 'src/@core/utils/constant';
import { ICustomModal } from 'src/@core/utils/types';
import useAddValueToDropdown from 'src/hooks/mutation/dropdown/useAddValueToDropdown';
import useFetchDropdownList, {
  IDropdown,
} from 'src/hooks/query/dropdown/useFetchDropdownList';
import CustomAutocomplete from '../../mui/Autocomplete';
import CustomButton from '../../mui/Button';
import CustomModal from '../../mui/Modal';
import CustomTextField from '../../mui/TextField';
import DropdownModal, { IDropdownModal } from '../DropdownModal';

export interface IDropdownWithParentModal
  extends ICustomModal<{
    type: keyof typeof DROPDOWN_TYPES;
    parentDropdownType: keyof typeof DROPDOWN_TYPES;
  }> {}

export interface IDropdownWithParentInitialValues {
  parentType: IDropdown | null;
  name: string;
  type: string;
}

export default function DropdownWithParentModal({
  dropdownWithParentModal,
  setDropdownWithParentModal,
}: {
  dropdownWithParentModal: IDropdownWithParentModal;
  setDropdownWithParentModal: Dispatch<
    SetStateAction<IDropdownWithParentModal>
  >;
}) {
  const {
    data: expenseCategories,
    isFetching: expenseCategoriesLoading,
    refetch: refetchExpenseCategories,
  } = useFetchDropdownList({
    type: DROPDOWN_TYPES.EXPENSE_CATEGORY,
  });

  const { mutate: addValueToDropdown, isPending: addValueToDropdownLoading } =
    useAddValueToDropdown();

  const [dropdownModal, setDropdownModal] = useState<IDropdownModal>({
    open: false,
  });

  if (
    !dropdownWithParentModal.data?.type ||
    !dropdownWithParentModal.data?.parentDropdownType
  ) {
    return null;
  }

  const initialValues: IDropdownWithParentInitialValues = {
    name: '',
    parentType: null,
    type: DROPDOWN_TYPES[dropdownWithParentModal.data?.type],
  };

  return (
    <CustomModal
      open={dropdownWithParentModal.open}
      onClose={() =>
        setDropdownWithParentModal({
          open: false,
        })
      }
      customTitle={`Create ${DROPDOWN_TYPES[dropdownWithParentModal.data.type]}`}
      sx={{
        width: '25%',
      }}
    >
      <>
        <Formik
          initialValues={initialValues}
          onSubmit={(values) => {
            addValueToDropdown({
              data: {
                ...values,
                parentType: values.parentType?._id,
              },
              onSuccess: () => {
                dropdownWithParentModal.fn?.onSuccess?.();
                setDropdownWithParentModal({ open: false });
              },
              onError: (err) => {
                dropdownWithParentModal.fn?.onError?.();
                toast.error(err.response?.data?.message ?? err.message ?? err);
              },
            });
          }}
        >
          {({ handleSubmit, setFieldValue }) => (
            <Form onSubmit={handleSubmit}>
              <Grid container gap={4}>
                <Grid item xs={12}>
                  <CustomAutocomplete
                    loading={expenseCategoriesLoading}
                    name="parentType"
                    label="Category"
                    onChange={(option) => {
                      setFieldValue('parentType', option);
                    }}
                    renderOption={(props, option) => (
                      <li {...props}>
                        <Box sx={{ width: '100%' }}>
                          <Typography>{option.name}</Typography>
                        </Box>
                      </li>
                    )}
                    options={expenseCategories ?? []}
                    getOptionLabel={(option) => option.name}
                    renderBeforeDropdown={() => (
                      <>
                        <Button
                          color="primary"
                          fullWidth
                          sx={{ justifyContent: 'flex-start', pl: 2 }}
                          onMouseDown={() => {
                            setDropdownModal({
                              open: true,
                              data: {
                                type: 'EXPENSE_CATEGORY',
                              },
                              fn: {
                                onSuccess: () => {
                                  refetchExpenseCategories();
                                },
                              },
                            });
                          }}
                        >
                          + Add New
                        </Button>
                      </>
                    )}
                  />
                </Grid>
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
        {dropdownModal.open && (
          <DropdownModal
            dropdownModal={dropdownModal}
            setDropdownModal={setDropdownModal}
          />
        )}
      </>
    </CustomModal>
  );
}
