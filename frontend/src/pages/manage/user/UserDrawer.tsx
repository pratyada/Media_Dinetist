// ** React Imports

// ** MUI Imports
import { Grid } from '@mui/material';
import Box, { BoxProps } from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// ** Icons Imports
import { Form, Formik } from 'formik';
import Close from 'mdi-material-ui/Close';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import CustomSelect from 'src/@core/components/mui/Select';
import CustomTextField from 'src/@core/components/mui/TextField';
import { COUNTRY_CODES, USER_ROLES } from 'src/@core/utils/constant';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import useCreateUser from 'src/hooks/mutation/user/useCreateUser';
import useUpdateUser from 'src/hooks/mutation/user/useUpdateUser';
import { IUser } from 'src/hooks/query/user/useFetchUserList';
import { useAuth } from 'src/hooks/useAuth';

import * as yup from 'yup';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

export interface IUserDrawerStateType extends ISidebarType<IUser> {
  action: 'edit' | 'create';
}

const UserDrawer = (props: ISidebarPropType<IUserDrawerStateType>) => {
  // ** Props
  const { state, setState } = props;

  const auth = useAuth();

  const { mutate: createUser, isPending: createUserLoading } = useCreateUser();
  const { mutate: updateUser, isPending: updateUserLoading } = useUpdateUser();

  return (
    <Formik
      initialValues={{
        firstName: state.data?.firstName ?? '',
        lastName: state.data?.lastName ?? '',
        countryCode: state.data?.countryCode ?? '',
        phone: state.data?.phone ?? '',
        email: state.data?.email ?? '',
        role: state.data?.role ?? '',
      }}
      enableReinitialize
      onSubmit={(values, { resetForm }) => {
        switch (state.action) {
          case 'create':
            createUser({
              data: values,
              onSuccess: () => {
                state.fn?.onSuccess?.();
                setState({
                  open: false,
                  action: 'create',
                });
                resetForm();
                toast.success('User added');
              },
              onError: (error) => {
                toast.error(
                  error.response?.data?.message ?? error.message ?? error,
                );
              },
            });
            break;
          case 'edit':
            if (!state.data?._id) {
              return;
            }
            updateUser({
              data: values,
              id: state.data?._id,
              onSuccess: () => {
                state.fn?.onSuccess?.();
                setState({
                  open: false,
                  action: 'create',
                });
                resetForm();
                toast.success('User updated');
              },
            });
          default:
            break;
        }
      }}
      validationSchema={yup.object({
        firstName: yup.string().required('This is a required field'),
        lastName: yup.string().required('This is a required field'),
        email: yup.string().required('This is a required field'),
        role: yup.string().required('This is a required field'),
      })}
    >
      {({ handleSubmit, resetForm }) => (
        <Drawer
          open={state.open}
          anchor="right"
          variant="temporary"
          onClose={() => {
            setState({
              open: false,
              action: 'create',
            });
            resetForm();
          }}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
        >
          <Header>
            <Typography variant="h6">
              {state.action === 'create' ? 'Add' : 'Edit'} User
            </Typography>
            <Close
              fontSize="small"
              onClick={() => {
                setState({
                  open: false,
                  action: 'create',
                });
                resetForm();
              }}
              sx={{ cursor: 'pointer' }}
            />
          </Header>
          <Box sx={{ p: 5 }}>
            <Form onSubmit={handleSubmit}>
              <Grid container spacing={6}>
                <Grid item xs={12}>
                  <CustomTextField name="firstName" label="First Name" />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField name="lastName" label="Last Name" />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField
                    name="email"
                    label="Email"
                    disabled={state.action === 'edit'}
                  />
                </Grid>
                <Grid item sm={4} xs={12}>
                  <CustomSelect
                    name="countryCode"
                    label="Code"
                    options={COUNTRY_CODES}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.value}
                  />
                </Grid>
                <Grid item sm={8} xs={12}>
                  <CustomTextField name="phone" label="Phone" />
                </Grid>
                <Grid item xs={12}>
                  <CustomSelect
                    name="role"
                    label="Role"
                    options={USER_ROLES}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.value}
                    disabled={auth.user?.role !== 'admin'}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <CustomButton
                    size="large"
                    type="submit"
                    variant="contained"
                    sx={{ mr: 3 }}
                    // loading={createUserLoading || updateUserLoading}
                  >
                    Submit
                  </CustomButton>
                  <CustomButton
                    size="large"
                    variant="outlined"
                    color="secondary"
                    onClick={() => {
                      setState({
                        open: false,
                        action: 'create',
                      });
                      resetForm();
                    }}
                  >
                    Cancel
                  </CustomButton>
                </Grid>
              </Grid>
            </Form>
          </Box>
        </Drawer>
      )}
    </Formik>
  );
};

export default UserDrawer;
