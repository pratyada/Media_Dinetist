// ** MUI Imports
import { Box, CircularProgress, Stack } from '@mui/material';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { DataGrid } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { useState } from 'react';
import CustomTextField from 'src/@core/components/mui/TextField';
import { ACL } from 'src/@core/utils/acl';
import useFetchMailList from 'src/hooks/query/mail/useFetchMailList';
import useFetchMailStats from 'src/hooks/query/mail/useFetchMailStats';

const Analytics = () => {
  const [filter, setFilter] = useState<{
    search?: string;
    page?: number;
    limit?: number;
  }>({});

  const { data: mailStats, isPending: mailStatsLoading } =
    useFetchMailStats(filter);

  const {
    data: mails,
    isLoading: mailsLoading,
    refetch,
  } = useFetchMailList({
    filter,
  });

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title={
              <Stack
                justifyContent="space-between"
                flexDirection="row"
                alignItems="center"
              >
                <Typography
                  fontSize="1.25rem"
                  fontWeight={500}
                  letterSpacing="0.0125em"
                >
                  Analytics
                </Typography>
                <Stack gap={2} alignItems="center" flexDirection="row">
                  <CustomTextField
                    withoutFormik
                    name="search"
                    value={filter.search}
                    onChange={(e) => {
                      setFilter((old) => ({ ...old, search: e.target.value }));
                    }}
                    label="Search"
                  />
                </Stack>
              </Stack>
            }
          ></CardHeader>
          <CardContent>
            <Grid container gap={4} alignItems="stretch">
              <Grid item xs={12} sm={3}>
                <Card>
                  <CardHeader title="Mails Sent" />
                  <CardContent>
                    {mailStatsLoading ? (
                      <CircularProgress />
                    ) : (
                      <Stack>
                        <Typography variant="h4">
                          {mailStats?.mailSent ?? '-'}
                        </Typography>
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Card>
                  <CardHeader title="Mails Opened" />
                  <CardContent>
                    {mailStatsLoading ? (
                      <CircularProgress />
                    ) : (
                      <Stack>
                        <Typography variant="h4">
                          {mailStats?.mailOpened ?? '-'}
                        </Typography>
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Card>
                  <CardHeader title="Total Clicks" />
                  <CardContent>
                    {mailStatsLoading ? (
                      <CircularProgress />
                    ) : (
                      <Stack>
                        <Typography variant="h4">
                          {mailStats?.clickCount ?? '-'}
                        </Typography>
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Card>
                  <CardHeader title="Bounced Emails" />
                  <CardContent>
                    {mailStatsLoading ? (
                      <CircularProgress />
                    ) : (
                      <Stack>
                        <Typography variant="h4" color="orangered">
                          {mailStats?.bounceCount ?? '-'}
                        </Typography>
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Email List" />
          <CardContent>
            <Box
              sx={{
                height: '100vh',
                overflowY: 'auto',
              }}
            >
              <DataGrid
                loading={mailsLoading}
                rows={mails?.data?.data || []}
                getRowId={(row) => row._id}
                columns={[
                  {
                    field: '_id',
                    headerName: 'ID',
                    width: 200,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'to',
                    headerName: 'Recipient',
                    width: 300,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'tag',
                    headerName: 'Tag',
                    width: 200,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'openCount',
                    headerName: 'Open Count',
                    width: 200,
                    valueGetter: ({ row }) => row.openCount || 0,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'openedAt',
                    headerName: 'Last Opened At',
                    width: 200,
                    valueGetter: ({ row }) =>
                      row.openedAt
                        ? dayjs(row.openedAt).format('MM-DD-YYYY hh:mm:ss A')
                        : '-',
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'clickCount',
                    headerName: 'Click Count',
                    width: 200,
                    valueGetter: ({ row }) => row.clickCount || 0,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'createdAt',
                    headerName: 'Date Sent',
                    width: 200,
                    valueGetter: ({ row }) =>
                      row.createdAt
                        ? dayjs(row.createdAt).format('MM-DD-YYYY hh:mm:ss A')
                        : '-',
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'from',
                    headerName: 'From',
                    width: 300,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'adminUser',
                    headerName: 'Sent By',
                    width: 200,
                    valueGetter: ({ row }) =>
                      [row.userDetails?.firstName, row.userDetails?.lastName]
                        .filter((i) => !!i)
                        .join(' '),
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                  },
                  {
                    field: 'status',
                    headerName: 'Email Status',
                    width: 200,
                    sortable: false,
                    filterable: false,
                    hideable: false,
                    disableColumnMenu: true,
                    renderCell: ({ row }) => (
                      <Typography
                        style={{
                          textTransform: 'capitalize',
                        }}
                      >
                        {row.status}
                      </Typography>
                    ),
                  },
                ]}
                paginationMode="server"
                paginationModel={{
                  page: (mails?.data?.curPage || 1) - 1,
                  pageSize: mails?.data?.limit || 20,
                }}
                onPaginationModelChange={(model) => {
                  setFilter((old) => ({
                    ...old,
                    page: model.page + 1,
                    limit: model.pageSize,
                  }));
                }}
                rowCount={mails?.data?.records}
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
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

Analytics.acl = [ACL.TEMPLATE.READ_ANALYTICS];

export default Analytics;
