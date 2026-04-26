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
import HtmlEditor from 'src/@core/components/editor/Editor';

import CustomButton from 'src/@core/components/mui/Button';
import CustomTextField from 'src/@core/components/mui/TextField';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import useCreateTemplate from 'src/hooks/mutation/template/useCreateTemplate';
import useUpdateTemplate from 'src/hooks/mutation/template/useUpdateTemplate';
import { ITemplate } from 'src/hooks/query/template/useFetchTemplates';

import * as yup from 'yup';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

export interface ITemplateDrawerStateType extends ISidebarType<ITemplate> {
  action: 'edit' | 'create';
}

const TemplateDrawer = (props: ISidebarPropType<ITemplateDrawerStateType>) => {
  // ** Props
  const { state, setState } = props;

  const { mutate: createTemplate, isPending: createTemplateLoading } =
    useCreateTemplate();
  const { mutate: updateTemplate, isPending: updateTemplateLoading } =
    useUpdateTemplate();

  return (
    <Formik
      initialValues={{
        name: state.data?.name ?? '',
        subject: state.data?.subject ?? '',
        html: state.data?.html ?? '',
      }}
      enableReinitialize
      onSubmit={(values, { resetForm }) => {
        switch (state.action) {
          case 'create':
            createTemplate({
              data: values,
              onSuccess: async () => {
                await state.fn?.onSuccess?.();
                setState({
                  open: false,
                  action: 'create',
                });
              },
            });
            break;
          case 'edit':
            if (!state.data?._id) {
              return;
            }

            updateTemplate({
              data: values,
              id: state.data?._id,
              onSuccess: async () => {
                await state.fn?.onSuccess?.();
                setState({
                  open: false,
                  action: 'create',
                });
              },
            });
          default:
            break;
        }
      }}
      validationSchema={yup.object({
        name: yup.string().trim().required('This is a required field'),
        subject: yup.string().trim().required('This is a required field'),
        html: yup.string().trim().required('This is a required field'),
      })}
    >
      {({ handleSubmit, resetForm, setFieldValue }) => (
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
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 800 } } }}
        >
          <Header>
            <Typography variant="h6">
              {state.action === 'create' ? 'Add' : 'Edit'} Template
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
                  <CustomTextField name="name" label="Name" />
                </Grid>
                <Grid item xs={12}>
                  <CustomTextField name="subject" label="Subject" />
                </Grid>
                <Grid
                  item
                  xs={12}
                  sx={{
                    minHeight: '950px',
                  }}
                >
                  <HtmlEditor name="html" label="Content" />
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
                    loading={createTemplateLoading || updateTemplateLoading}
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

export default TemplateDrawer;
