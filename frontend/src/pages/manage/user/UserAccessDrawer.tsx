// ** React Imports

// ** MUI Imports
import { Checkbox, Divider, FormControlLabel, Grid } from '@mui/material';
import Box, { BoxProps } from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// ** Icons Imports
import { Form, Formik } from 'formik';
import Close from 'mdi-material-ui/Close';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import { ACLS } from 'src/@core/utils/acl';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import useUpdateUser from 'src/hooks/mutation/user/useUpdateUser';
import { IUser } from 'src/hooks/query/user/useFetchUserList';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

export interface IUserAccessDrawerStateType extends ISidebarType<IUser> {}

const UserAccessDrawer = (
  props: ISidebarPropType<IUserAccessDrawerStateType>,
) => {
  // ** Props
  const { state, setState } = props;

  const { mutate: updateUser, isPending: updateUserLoading } = useUpdateUser();

  return (
    <Formik
      initialValues={{
        acls: state.data?.acls ?? [],
      }}
      enableReinitialize
      onSubmit={(values, { resetForm }) => {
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
            });
            resetForm();
            toast.success('User updated');
          },
        });
      }}
    >
      {({ handleSubmit, resetForm, values, setFieldValue }) => (
        <Drawer
          open={state.open}
          anchor="right"
          variant="temporary"
          onClose={() => {
            setState({
              open: false,
            });
            resetForm();
          }}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
        >
          <Header>
            <Typography variant="h6">Edit User Access</Typography>
            <Close
              fontSize="small"
              onClick={() => {
                setState({
                  open: false,
                });
                resetForm();
              }}
              sx={{ cursor: 'pointer' }}
            />
          </Header>
          <Box sx={{ p: 5 }}>
            <Form onSubmit={handleSubmit}>
              <Grid container spacing={6}>
                {ACLS.map((acl, index) => (
                  <>
                    <Grid item sm={4} xs={12}>
                      <Typography marginTop="10px">
                        <strong>{acl.name}</strong>
                      </Typography>
                    </Grid>
                    <Grid item sm={8} xs={12}>
                      <Grid container spacing={6}>
                        {acl.acls.map((access, index) => (
                          <Grid item sm={6} xs={12}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={values.acls.includes(access.ACL)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setFieldValue('acls', [
                                        ...(values.acls ?? []),
                                        access.ACL,
                                      ]);
                                    } else {
                                      setFieldValue('acls', [
                                        ...(values.acls ?? []).filter(
                                          (i) => i !== access.ACL,
                                        ),
                                      ]);
                                    }
                                  }}
                                />
                              }
                              label={access.name}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider />
                    </Grid>
                  </>
                ))}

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

export default UserAccessDrawer;
