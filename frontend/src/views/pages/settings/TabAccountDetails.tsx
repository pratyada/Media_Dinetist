// ** MUI Imports
import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';

// ** Icons Imports
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import CustomSelect from 'src/@core/components/mui/Select';
import CustomTextField from 'src/@core/components/mui/TextField';
import FallbackSpinner from 'src/@core/components/spinner';
import { ACL } from 'src/@core/utils/acl';
import { BANK_ACCOUNT_TYPES } from 'src/@core/utils/constant';
import useUpdatePropertyDetails from 'src/hooks/mutation/property/useUpdatePropertyDetails';
import useFetchPropertyDetails from 'src/hooks/query/property/useFetchPropertyDetails';
import { useAuth } from 'src/hooks/useAuth';
import * as yup from 'yup';

const TabAccountDetails = () => {
  const auth = useAuth();

  // Hooks
  const { data: propertyDetails, isFetching: propertyDetailsLoading } =
    useFetchPropertyDetails();
  const { mutate: updateProperty, isPending: updatePropertyLoading } =
    useUpdatePropertyDetails();

  return (
    <CardContent>
      {propertyDetailsLoading ? (
        <FallbackSpinner />
      ) : (
        <Formik
          initialValues={{
            bankAccountName: propertyDetails?.bankAccountName,
            bankAccountNo: propertyDetails?.bankAccountNo,
            bankAccountIfsc: propertyDetails?.bankAccountIfsc,
            bankAccountType: propertyDetails?.bankAccountType,
            accountPan: propertyDetails?.accountPan,
          }}
          validationSchema={yup.object({
            bankAccountName: yup
              .string()
              .trim()
              .required('This is a required field'),
            bankAccountNo: yup
              .string()
              .trim()
              .required('This is a required field'),
            bankAccountIfsc: yup
              .string()
              .trim()
              .required('This is a required field'),
            bankAccountType: yup
              .string()
              .trim()
              .required('This is a required field'),
            accountPan: yup
              .string()
              .trim()
              .required('This is a required field'),
          })}
          onSubmit={(values) => {
            updateProperty({
              data: values,
              onSuccess: (res) => {
                toast.success(res.message);
                window.location.reload();
              },
              onError: (err) => {
                toast.error(err.response?.data?.message ?? err.message ?? err);
              },
            });
          }}
        >
          {({ handleSubmit, setFieldValue, errors }) => (
            <Form onSubmit={handleSubmit}>
              <Grid container spacing={7}>
                <Grid item xs={12} sm={12}>
                  <CustomTextField
                    name="bankAccountName"
                    fullWidth
                    label="Account name"
                    placeholder="Account name"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    name="bankAccountNo"
                    type="number"
                    fullWidth
                    label="Account no."
                    placeholder="Account no."
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    name="bankAccountIfsc"
                    fullWidth
                    label="IFSC"
                    placeholder="IFSC"
                  />
                </Grid>
                <Grid item xs={2} sm={4}>
                  <CustomSelect
                    name="bankAccountType"
                    label="Account Type"
                    options={BANK_ACCOUNT_TYPES}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.value}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <CustomTextField
                    name="accountPan"
                    fullWidth
                    label="PAN"
                    placeholder="PAN"
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  sx={{
                    display: 'flex',
                    gap: 3.5,
                  }}
                >
                  <CustomButton
                    variant="contained"
                    type="submit"
                    loading={updatePropertyLoading}
                    disabled={!auth.user?.acls.includes(ACL.PROPERTY.UPDATE)}
                  >
                    Save Changes
                  </CustomButton>
                  <Button
                    type="reset"
                    variant="outlined"
                    color="secondary"
                    disabled={!auth.user?.acls.includes(ACL.PROPERTY.UPDATE)}
                  >
                    Reset
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      )}
    </CardContent>
  );
};

export default TabAccountDetails;
