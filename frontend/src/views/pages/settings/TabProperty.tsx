// ** React Imports
import { ChangeEvent, ElementType, useEffect, useState } from 'react';

// ** MUI Imports
import Box from '@mui/material/Box';
import Button, { ButtonProps } from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

// ** Icons Imports
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import CustomAutocompleteMultiple from 'src/@core/components/mui/Autocomplete/multiple';
import CustomButton from 'src/@core/components/mui/Button';
import CustomSelect from 'src/@core/components/mui/Select';
import CustomTextField from 'src/@core/components/mui/TextField';
import FallbackSpinner from 'src/@core/components/spinner';
import { ACL } from 'src/@core/utils/acl';
import { COUNTRY_CODES } from 'src/@core/utils/constant';
import { resizeFile } from 'src/@core/utils/image';
import useUpdatePropertyDetails from 'src/hooks/mutation/property/useUpdatePropertyDetails';
import useFetchCityList from 'src/hooks/query/dropdown/useFetchCityList';
import useFetchCountryList from 'src/hooks/query/dropdown/useFetchCountryList';
import useFetchStateList from 'src/hooks/query/dropdown/useFetchStateList';
import useFetchPropertyDetails from 'src/hooks/query/property/useFetchPropertyDetails';
import { useAuth } from 'src/hooks/useAuth';
import * as yup from 'yup';

const ImgStyled = styled('img')(({ theme }) => ({
  width: 120,
  height: 120,
  marginRight: theme.spacing(6.25),
  borderRadius: theme.shape.borderRadius,
}));

const ButtonStyled = styled(Button)<
  ButtonProps & { component?: ElementType; htmlFor?: string }
>(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    textAlign: 'center',
  },
}));

const ResetButtonStyled = styled(Button)<ButtonProps>(({ theme }) => ({
  marginLeft: theme.spacing(4.5),
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    marginLeft: 0,
    textAlign: 'center',
    marginTop: theme.spacing(4),
  },
}));

export interface IPropertyInitialValues {
  name?: string;
  country?: string;
  state?: string;
  city?: string;
  countryCode?: string;
  phone?: string;
  address?: string;
  gstin?: string;
  latitude?: string;
  longitude?: string;
  email?: string;
  marketingEmails?: string[];
  companyLogoFile?: File;
}

const TabProperty = () => {
  // ** State
  const [selectedCountry, setSelectedCountry] = useState<string>();
  const [selectedState, setSelectedState] = useState<string>();
  const [initialValues, setInitialValues] = useState<IPropertyInitialValues>(
    {},
  );

  const auth = useAuth();

  // Hooks
  const { data: propertyDetails, isFetching: propertyDetailsLoading } =
    useFetchPropertyDetails();
  const { data: countryList, isFetching: countryListLoading } =
    useFetchCountryList();
  const { data: stateList, isFetching: stateListLoading } = useFetchStateList({
    countryCode: selectedCountry,
  });
  const { data: cityList, isFetching: cityListLoading } = useFetchCityList({
    countryCode: selectedCountry,
    stateCode: selectedState,
  });
  const { mutate: updateProperty, isPending: updatePropertyLoading } =
    useUpdatePropertyDetails();

  useEffect(() => {
    setSelectedCountry(propertyDetails?.country);
    setSelectedState(propertyDetails?.state);
    setInitialValues({
      name: propertyDetails?.name,
      gstin: propertyDetails?.gstin,
      country: propertyDetails?.country,
      state: propertyDetails?.state,
      city: propertyDetails?.city,
      countryCode: propertyDetails?.countryCode,
      phone: propertyDetails?.phone,
      address: propertyDetails?.address,
      latitude: propertyDetails?.latitude,
      longitude: propertyDetails?.longitude,
      email: propertyDetails?.email,
      marketingEmails: propertyDetails?.marketingEmails ?? [],
    });
  }, [propertyDetails]);

  return (
    <CardContent>
      {propertyDetailsLoading ? (
        <FallbackSpinner />
      ) : (
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={yup.object({
            email: yup.string().trim().required().email('Email not valid'),
            marketingEmails: yup
              .array()
              .of(yup.string().trim().email('Email not valid')),
            name: yup
              .string()
              .trim()
              .required('Property name is a required field'),
            country: yup
              .string()
              .trim()
              .required('Country is a required field'),
            state: yup.string().trim().required('State is a required field'),
            city: yup.string().trim().required('City is a required field'),
            countryCode: yup
              .string()
              .trim()
              .required('Country code is a required field'),
            phone: yup.string().trim().required('Phone is a required field'),
            address: yup
              .string()
              .trim()
              .required('Address is a required field'),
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
          {({ handleSubmit, setFieldValue, values }) => (
            <Form onSubmit={handleSubmit}>
              <Grid container spacing={7}>
                <Grid item xs={12} sx={{ mt: 4.8, mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ImgStyled
                      src={
                        values.companyLogoFile
                          ? URL.createObjectURL(values.companyLogoFile)
                          : propertyDetails?.companyLogo ||
                            '/images/avatars/1.png'
                      }
                      alt="Profile Pic"
                    />
                    <Box>
                      <ButtonStyled
                        component="label"
                        variant="contained"
                        htmlFor="account-settings-upload-image"
                      >
                        Upload New Photo
                        <input
                          hidden
                          type="file"
                          onChange={async (file: ChangeEvent) => {
                            const { files } = file.target as HTMLInputElement;
                            if (files && files.length !== 0) {
                              const compressedFile = await resizeFile(files[0]);
                              setFieldValue('companyLogoFile', compressedFile);
                            }
                          }}
                          accept="image/png, image/jpeg"
                          id="account-settings-upload-image"
                        />
                      </ButtonStyled>
                      <Typography variant="body2" sx={{ mt: 5 }}>
                        Allowed PNG or JPEG. Max size of 800K.
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={12}>
                  <CustomTextField
                    name="name"
                    fullWidth
                    label="Property name"
                    placeholder="Property name"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    fullWidth
                    name="email"
                    label="Email"
                    placeholder="johnDoe@example.com"
                  />
                </Grid>
                <Grid item xs={2} sm={1}>
                  <CustomSelect
                    name="countryCode"
                    label="Code"
                    options={COUNTRY_CODES}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.value}
                  />
                </Grid>
                <Grid item xs={10} sm={5}>
                  <CustomTextField name="phone" label="Phone" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomTextField name="gstin" label="GSTIN" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomSelect
                    name="country"
                    options={countryList ?? []}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.isoCode}
                    label="Country"
                    onChange={(e) => {
                      setFieldValue('country', e.target.value);
                      setSelectedCountry(e.target.value as string);
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomSelect
                    name="state"
                    options={stateList ?? []}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.isoCode}
                    label="State"
                    onChange={(e) => {
                      setFieldValue('state', e.target.value);
                      setSelectedState(e.target.value as string);
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomSelect
                    name="city"
                    options={cityList ?? []}
                    getOptionLabel={(option) => option.name}
                    getOptionValue={(option) => option.name}
                    label="City"
                    onChange={(e) => {
                      const city = cityList?.find(
                        (city) => city.name === e.target.value,
                      );

                      setFieldValue('city', city?.name);
                      setFieldValue('latitude', city?.latitude);
                      setFieldValue('longitude', city?.longitude);
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    name="address"
                    label="Address"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomAutocompleteMultiple
                    name="marketingEmails"
                    multiple
                    onChange={(value) => {
                      setFieldValue('marketingEmails', value);
                    }}
                    options={[]}
                    freeSolo
                    label="Marketing Emails"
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

export default TabProperty;
