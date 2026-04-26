import { Autocomplete, Box, Stack, TextField, Typography } from '@mui/material';
import { Form, Formik } from 'formik';
import parse from 'html-react-parser';
import { Dispatch, SetStateAction } from 'react';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import CustomModal from 'src/@core/components/mui/Modal';
import CustomTextField from 'src/@core/components/mui/TextField';
import { ICustomModal } from 'src/@core/utils/types';
import useFetchContactCategory from 'src/hooks/mutation/customer/useFetchCustomerCategory';
import useSendTemplate from 'src/hooks/mutation/template/useSendTemplate';
import { ITemplate } from 'src/hooks/query/template/useFetchTemplates';
import * as yup from 'yup';

export default function SendTemplateModal({
  sendTemplateModal,
  setSendTemplateModal,
}: {
  sendTemplateModal: ICustomModal<ITemplate>;
  setSendTemplateModal: Dispatch<SetStateAction<ICustomModal<ITemplate>>>;
}) {
  const { mutate: sendMail, isPending: sendMailLoading } = useSendTemplate();
  const { data: contactCategory, isFetching: contactCategoryLoading } =
    useFetchContactCategory();
  return (
    <CustomModal
      sx={{
        width: '50%',
      }}
      onClose={() =>
        setSendTemplateModal({
          open: false,
        })
      }
      open={sendTemplateModal.open}
      title="Send mails using this template"
    >
      <>
        <Stack
          spacing={2}
          justifyContent="flex-start"
          sx={{
            my: 2,
          }}
        >
          <Typography>
            <strong>Subject:</strong> {sendTemplateModal.data?.subject}
          </Typography>
          <Box>
            <Typography>
              <strong style={{ textDecoration: 'underline' }}>Content:</strong>
            </Typography>
            <Typography>{parse(sendTemplateModal.data?.html || '')}</Typography>
          </Box>
        </Stack>
        <Formik
          validationSchema={yup.object({
            count: yup
              .number()
              .nullable()
              .max(40000)
              .required('Count is required'),
            category: yup.string().nullable().required('Category is required'),
          })}
          initialValues={{
            count: 10,
            category: '',
          }}
          onSubmit={(values) => {
            if (!sendTemplateModal.data?._id) {
              return;
            }

            sendMail({
              data: {
                count: +values.count,
                category: [values.category],
              },
              id: sendTemplateModal.data._id,
              onSuccess: () => {
                sendTemplateModal.fn?.onSuccess &&
                  sendTemplateModal.fn.onSuccess();
                setSendTemplateModal({
                  open: false,
                });
                toast.success('Success. Request is being processed.');
              },
            });
          }}
        >
          {({ handleSubmit, setFieldValue, values, errors, touched }) => (
            <Form onSubmit={handleSubmit}>
              <Stack spacing={2} alignItems="flex-start">
                <Autocomplete
                  options={contactCategory?.data || []}
                  value={values.category}
                  loading={contactCategoryLoading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Category"
                      error={touched.category && !!errors.category}
                      helperText={touched.category && errors.category}
                      autoComplete="off"
                      fullWidth
                      color="secondary"
                    />
                  )}
                  fullWidth
                  onChange={(_, nval) => {
                    setFieldValue('category', nval);
                  }}
                  disableClearable
                  autoComplete
                  autoHighlight
                  autoSelect
                />
                <CustomTextField name="count" label="Count" />
                <CustomButton
                  type="submit"
                  loading={sendMailLoading}
                  variant="contained"
                >
                  Send
                </CustomButton>
              </Stack>
            </Form>
          )}
        </Formik>
      </>
    </CustomModal>
  );
}
