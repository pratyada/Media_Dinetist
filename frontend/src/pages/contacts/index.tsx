import { Card, CardContent, CardHeader, Grid, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useState } from 'react';
import CustomSelect from 'src/@core/components/mui/Select';
import CustomTextField from 'src/@core/components/mui/TextField';
import { ACL } from 'src/@core/utils/acl';
import useFetchContactCategory from 'src/hooks/mutation/customer/useFetchCustomerCategory';
import useFetchCustomerListWithPagination, {
  IFetchCustomerListFilterWithPagination,
} from 'src/hooks/query/customer/useFetchCustomersWithPagination';
import CustomerDrawer, { ICusomerDrawerStateType } from './CustomerDrawer';
import TableHeader from './TableHeader';

const Contact = () => {
  const [filter, setFilter] = useState<IFetchCustomerListFilterWithPagination>({
    search: '',
    category: '',
  });

  const {
    data: customers,
    isFetching: customersLoading,
    refetch: refetchCustomers,
  } = useFetchCustomerListWithPagination({
    ...filter,
  });

  const [customerDrawer, setCustomerDrawer] = useState<ICusomerDrawerStateType>(
    {
      open: false,
      action: 'create',
    },
  );

  const { data: customerCategories, isFetching: contactCategoryLoading } =
    useFetchContactCategory();

  return (
    <Card style={{ marginBottom: '50px' }}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Search Filters" />
          <CardContent>
            <Grid container spacing={6}>
              <Grid item sm={4} xs={12}>
                <CustomTextField
                  withoutFormik
                  name="search"
                  value={filter.search}
                  onChange={(e) => {
                    setFilter((old) => ({ ...old, search: e.target.value }));
                  }}
                  label="Search"
                />
              </Grid>
              <Grid item sm={4} xs={12}>
                <CustomSelect
                  label="Select Category"
                  value={filter.category}
                  options={
                    customerCategories?.data?.map((item) => ({
                      name: item,
                      value: item,
                    })) ?? []
                  }
                  getOptionLabel={(option) => option.name}
                  getOptionValue={(option) => option.value}
                  onChange={(e) => {
                    setFilter((old) => ({
                      ...old,
                      category: e.target.value as string,
                    }));
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
      <TableHeader
        toggle={() => {
          setCustomerDrawer({
            open: true,
            action: 'create',
            fn: {
              onSuccess: async () => {
                await refetchCustomers();
              },
            },
          });
        }}
      />
      <DataGrid
        autoHeight
        loading={customersLoading}
        rows={customers?.data ?? []}
        getRowId={(row) => row._id}
        columns={[
          {
            headerName: 'Name',
            field: 'name',
            disableColumnMenu: true,
            minWidth: 225,
          },
          {
            headerName: 'Email',
            field: 'email',
            disableColumnMenu: true,
            minWidth: 300,
          },
          {
            headerName: 'Phone No.',
            field: 'phoneNo',
            disableColumnMenu: true,
            minWidth: 225,
          },
          {
            headerName: 'Categories',
            field: 'category',
            disableColumnMenu: true,
            flex: 1,
            renderCell: ({ row }) =>
              row.category ? (
                <Typography>{row.category.join(', ')}</Typography>
              ) : (
                ''
              ),
          },
        ]}
        paginationMode="server"
        checkboxSelection
        paginationModel={{
          page: (customers?.curPage || 1) - 1,
          pageSize: customers?.limit ?? 20,
        }}
        pageSizeOptions={[
          {
            label: '5',
            value: 5,
          },
          {
            label: '20',
            value: 20,
          },
          {
            label: '50',
            value: 50,
          },
          {
            label: '100',
            value: 100,
          },
        ]}
        onPaginationModelChange={(model) => {
          setFilter((old) => ({
            ...old,
            page: model.page + 1,
            limit: model.pageSize,
          }));
        }}
        rowCount={customers?.records ?? 0}
      />
      <CustomerDrawer state={customerDrawer} setState={setCustomerDrawer} />
    </Card>
  );
};

Contact.acl = [ACL.CONTACT.READ];

export default Contact;
