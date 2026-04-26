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
import { useState } from 'react';
import toast from 'react-hot-toast';
import CustomAutocomplete from 'src/@core/components/mui/Autocomplete';
import CustomButton from 'src/@core/components/mui/Button';
import CustomSelect from 'src/@core/components/mui/Select';
import CustomTextField from 'src/@core/components/mui/TextField';
import { DROPDOWN_TYPES } from 'src/@core/utils/constant';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import useAddCustomer from 'src/hooks/mutation/customer/useAddCustomer';
import { ICustomer } from 'src/hooks/query/customer/useFetchCustomers';
import useFetchCityList from 'src/hooks/query/dropdown/useFetchCityList';
import useFetchCountryList from 'src/hooks/query/dropdown/useFetchCountryList';
import useFetchDropdownList, {
  IDropdown,
} from 'src/hooks/query/dropdown/useFetchDropdownList';
import useFetchStateList from 'src/hooks/query/dropdown/useFetchStateList';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

export interface ICustomerInitialValues {
  name: string;
  email: string;
  phoneNo: string;
  category?: IDropdown;
  country?: string;
  state?: string;
  city?: string;
}

export interface ICusomerDrawerStateType extends ISidebarType<ICustomer> {
  action: 'edit' | 'create';
}

const CustomerDrawer = (props: ISidebarPropType<ICusomerDrawerStateType>) => {
  // ** Props
  const { state, setState } = props;

  const initialValues: ICustomerInitialValues = {
    name: '',
    email: '',
    phoneNo: '',
    country: 'IN',
  };

  const { mutate: addCustomer, isPending: addCustomerLoading } =
    useAddCustomer();
  const [selectedCountry, setSelectedCountry] = useState<string>('IN');
  const [selectedState, setSelectedState] = useState<string>();

  const { data: countryList } = useFetchCountryList();
  const { data: stateList } = useFetchStateList({
    countryCode: selectedCountry,
  });
  const { data: cityList } = useFetchCityList({
    countryCode: selectedCountry,
    stateCode: selectedState,
  });

  const { data: customerCategories } = useFetchDropdownList({
    type: DROPDOWN_TYPES.CUSTOMER_CATEGORY,
  });

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values, { resetForm }) => {
        switch (state.action) {
          case 'create':
            addCustomer({
              data: {
                ...values,
                phoneNo: values.phoneNo.toString(),
                category: [values.category?.name].filter(
                  (item) => !!item,
                ) as string[],
              },
              onSuccess: () => {
                state.fn?.onSuccess?.();
                setState({
                  open: false,
                  action: 'create',
                });
                resetForm();
                toast.success('Contact added');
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
            break;
          default:
            break;
        }
      }}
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
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
        >
          <Header>
            <Typography variant="h6">
              {state.action === 'create' ? 'Add' : 'Edit'} Contact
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
                  <CustomAutocomplete
                    options={customerCategories ?? []}
                    name="category"
                    label="Category"
                    onChange={(value) => {
                      setFieldValue('category', value);
                    }}
                    getOptionLabel={(option) => option.name}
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
          </Box>
        </Drawer>
      )}
    </Formik>
  );
};

export default CustomerDrawer;
