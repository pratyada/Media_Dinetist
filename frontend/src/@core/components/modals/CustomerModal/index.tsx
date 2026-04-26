import { Grid } from '@mui/material';
import { Form, Formik } from 'formik';
import { Dispatch, SetStateAction, useState } from 'react';
import { ICustomModal } from 'src/@core/utils/types';
import useAddCustomer from 'src/hooks/mutation/customer/useAddCustomer';
import useFetchCityList from 'src/hooks/query/dropdown/useFetchCityList';
import useFetchCountryList from 'src/hooks/query/dropdown/useFetchCountryList';
import useFetchStateList from 'src/hooks/query/dropdown/useFetchStateList';
import useFetchPropertyDetails from 'src/hooks/query/property/useFetchPropertyDetails';
import CustomButton from '../../mui/Button';
import CustomModal from '../../mui/Modal';
import CustomSelect from '../../mui/Select';
import CustomTextField from '../../mui/TextField';

export default function CustomerModal({
  customerModal,
  setCustomerModal,
}: {
  customerModal: ICustomModal;
  setCustomerModal: Dispatch<SetStateAction<ICustomModal>>;
}) {
  const { mutate: addCustomer, isPending: addCustomerLoading } =
    useAddCustomer();
  const [selectedCountry, setSelectedCountry] = useState<string>('IN');
  const [selectedState, setSelectedState] = useState<string>();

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

  return (
    <CustomModal
      open={customerModal.open}
      onClose={() =>
        setCustomerModal({
          open: false,
        })
      }
      customTitle="Create Customer"
      sx={{
        width: '25%',
      }}
    >
      <Formik
        initialValues={{
          name: '',
          email: '',
          phoneNo: '',
          country: 'IN',
        }}
        onSubmit={(values) => {
          addCustomer({
            data: { ...values, phoneNo: values.phoneNo.toString() },
            onSuccess: () => {
              customerModal.fn?.onSuccess?.();
              setCustomerModal({
                open: false,
              });
            },
            onError: () => {
              customerModal.fn?.onError?.();
            },
          });
        }}
      >
        {({ handleSubmit, setFieldValue }) => (
          <Form onSubmit={handleSubmit}>
            <Grid container gap={4}>
              <Grid item xs={12}>
                <CustomTextField name="name" label="Name" />
              </Grid>
              <Grid item xs={12}>
                <CustomTextField name="email" label="Email" />
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  name="phoneNo"
                  label="Phone No."
                  type="number"
                />
              </Grid>
              <Grid item xs={12}>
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
              <Grid item xs={12}>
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
              <Grid item xs={12}>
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
              <Grid item xs={12}>
                <CustomButton
                  type="submit"
                  variant="contained"
                  loading={addCustomerLoading}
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
