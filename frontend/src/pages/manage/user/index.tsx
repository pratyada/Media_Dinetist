import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarExport,
} from '@mui/x-data-grid';
import { CogOutline, PencilOutline } from 'mdi-material-ui';
import { useState } from 'react';
import CustomTextField from 'src/@core/components/mui/TextField';
import useFetchUserList, {
  IFetchUserListFilterWithPagination,
  IUser,
} from 'src/hooks/query/user/useFetchUserList';
import { useAuth } from 'src/hooks/useAuth';
import TableHeader from './TableHeader';
import UserAccessDrawer, {
  IUserAccessDrawerStateType,
} from './UserAccessDrawer';
import UserDrawer, { IUserDrawerStateType } from './UserDrawer';

export default function User() {
  const auth = useAuth();
  const [filter, setFilter] = useState<IFetchUserListFilterWithPagination>({});
  const [userAccessDrawer, setUserAccessDrawer] =
    useState<IUserAccessDrawerStateType>({
      open: false,
    });
  const [userDrawer, setUserDrawer] = useState<IUserDrawerStateType>({
    open: false,
    action: 'create',
  });

  const {
    data: users,
    isFetching: usersLoading,
    refetch: refetchUsers,
  } = useFetchUserList(filter);

  return (
    <Card>
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Search Filters" />
          <CardContent>
            <Grid container spacing={6}>
              <Grid item sm={4} xs={12}>
                <CustomTextField
                  withoutFormik
                  label="Search"
                  value={filter.search}
                  onChange={(e) => {
                    setFilter((old) => ({ ...old, search: e.target.value }));
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
      <TableHeader
        toggle={() => {
          setUserDrawer({
            open: true,
            action: 'create',
            fn: {
              onSuccess: async () => {
                await refetchUsers();
              },
            },
          });
        }}
      />
      <DataGrid
        autoHeight
        loading={usersLoading}
        rows={users?.data ?? []}
        getRowId={(row) => row._id}
        slots={{
          toolbar: () => (
            <GridToolbarContainer>
              <GridToolbarColumnsButton />
              <GridToolbarExport />
            </GridToolbarContainer>
          ),
        }}
        columns={[
          {
            headerName: 'Name',
            field: 'name',
            disableColumnMenu: true,
            minWidth: 250,
            renderCell: ({ row }: { row: IUser }) => (
              <Typography>
                {[row.firstName, row.lastName].filter((i) => !!i).join(' ')}
              </Typography>
            ),
          },
          {
            headerName: 'Email',
            field: 'email',
            disableColumnMenu: true,
            minWidth: 300,
            renderCell: ({ row }: { row: IUser }) => (
              <Typography textTransform="lowercase" fontSize={12}>
                {row.email}
              </Typography>
            ),
          },
          {
            headerName: 'Phone',
            field: 'phone',
            disableColumnMenu: true,
            minWidth: 250,
            renderCell: ({ row }: { row: IUser }) => (
              <Typography>
                {[row.countryCode, row.phone].filter((i) => !!i).join(' ')}
              </Typography>
            ),
          },
          {
            headerName: 'Role',
            field: 'role',
            disableColumnMenu: true,
            minWidth: 50,
            renderCell: ({ row }: { row: IUser }) => (
              <Typography textTransform="capitalize">{row.role}</Typography>
            ),
          },
          {
            flex: 0.1,
            minWidth: 90,
            sortable: false,
            field: 'actions',
            headerName: 'Actions',
            renderCell: ({ row }: { row: IUser }) => (
              <>
                <IconButton
                  size="small"
                  disabled={
                    auth.user?._id !== row._id && auth.user?.role !== 'admin'
                  }
                  onClick={() => {
                    setUserDrawer({
                      open: true,
                      action: 'edit',
                      data: row,
                      fn: {
                        onSuccess: async () => {
                          await refetchUsers();
                        },
                      },
                    });
                  }}
                >
                  <PencilOutline fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={auth.user?.role !== 'admin'}
                  onClick={() => {
                    setUserAccessDrawer({
                      open: true,
                      data: row,
                      fn: {
                        onSuccess: async () => {
                          await refetchUsers();
                        },
                      },
                    });
                  }}
                >
                  <CogOutline fontSize="small" />
                </IconButton>
              </>
            ),
          },
        ]}
      />

      <UserAccessDrawer
        state={userAccessDrawer}
        setState={setUserAccessDrawer}
      />
      <UserDrawer state={userDrawer} setState={setUserDrawer} />
    </Card>
  );
}
