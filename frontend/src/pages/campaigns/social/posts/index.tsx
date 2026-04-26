import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ACL } from 'src/@core/utils/acl';
import { useAuth } from 'src/hooks/useAuth';
import useFetchContents, { IContent } from 'src/hooks/query/content/useFetchContents';
import { axiosInstance } from 'src/configs/api';
import PostDrawer, { IPostDrawerStateType } from './PostDrawer';
import PostReviewDrawer, { IPostReviewDrawerState } from './PostReviewDrawer';
import QuickPost from './QuickPost';
import Send from 'mdi-material-ui/Send';

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'> = {
  draft: 'default',
  review: 'info',
  approved: 'primary',
  scheduled: 'warning',
  publishing: 'info',
  published: 'success',
  failed: 'error',
};

const Posts = () => {
  const auth = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [postDrawer, setPostDrawer] = useState<IPostDrawerStateType>({ open: false });
  const [reviewDrawer, setReviewDrawer] = useState<IPostReviewDrawerState>({ open: false });
  const [quickPostOpen, setQuickPostOpen] = useState(false);

  const { data: contentsData, isLoading, refetch } = useFetchContents({
    page,
    limit: 20,
    search: search || undefined,
    status: statusFilter,
  });

  const handlePublish = async (contentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await axiosInstance.post(`/content/${contentId}/publish`);
      toast.success('Publishing to Instagram...');
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Publish failed');
    }
  };

  const handleRowClick = (row: IContent) => {
    setReviewDrawer({
      open: true,
      data: row,
      fn: { onSuccess: () => { refetch(); } },
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      flex: 1,
      minWidth: 180,
    },
    {
      field: 'mediaType',
      headerName: 'Type',
      width: 90,
      renderCell: ({ value }) => (
        <Chip label={value} size="small" variant="outlined" />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 110,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={STATUS_COLORS[value] ?? 'default'}
        />
      ),
    },
    {
      field: 'scheduledAt',
      headerName: 'Scheduled',
      width: 150,
      renderCell: ({ value }) =>
        value ? dayjs(value).format('DD MMM, h:mm A') : '-',
    },
    {
      field: 'aiGenerated',
      headerName: 'AI',
      width: 50,
      renderCell: ({ value }) => (value ? 'Yes' : '-'),
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 100,
      renderCell: ({ value }) => dayjs(value).format('DD MMM'),
    },
    {
      field: 'actions',
      headerName: '',
      width: 60,
      sortable: false,
      renderCell: ({ row }) => {
        const canPublish =
          auth.user?.acls.includes(ACL.CONTENT.PUBLISH) &&
          ['approved', 'failed'].includes(row.status) &&
          row.socialAccountId;

        return canPublish ? (
          <IconButton
            size="small"
            color="primary"
            onClick={(e) => handlePublish(row._id, e)}
            title="Publish now"
          >
            <Send fontSize="small" />
          </IconButton>
        ) : null;
      },
    },
  ];

  const rows = (contentsData?.data ?? []).map((c: IContent) => ({
    id: c._id,
    ...c,
  }));

  return (
    <>
      <Card>
        <CardHeader
          title={
            <Grid container justifyContent="space-between" alignItems="center" spacing={1}>
              <Grid item>
                <Typography variant="h6">Posts</Typography>
              </Grid>
              <Grid item>
                <Stack direction="row" gap={1}>
                  {isMobile && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setQuickPostOpen(true)}
                      disabled={!auth.user?.acls.includes(ACL.CONTENT.ADD)}
                    >
                      Quick Post
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    size={isMobile ? 'small' : 'medium'}
                    disabled={!auth.user?.acls.includes(ACL.CONTENT.ADD)}
                    onClick={() =>
                      setPostDrawer({
                        open: true,
                        fn: { onSuccess: () => { refetch(); } },
                      })
                    }
                  >
                    + Create Post
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          }
        />
        <CardContent>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                fullWidth
                placeholder="Search posts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {['all', 'draft', 'review', 'approved', 'scheduled', 'published', 'failed'].map((s) => (
                  <Chip
                    key={s}
                    label={s.charAt(0).toUpperCase() + s.slice(1)}
                    size="small"
                    color={
                      statusFilter === s || (s === 'all' && !statusFilter)
                        ? 'primary'
                        : 'default'
                    }
                    onClick={() => setStatusFilter(s === 'all' ? undefined : s)}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>

          <DataGrid
            rows={rows}
            columns={columns}
            loading={isLoading}
            autoHeight
            pageSizeOptions={[20]}
            paginationModel={{ page: page - 1, pageSize: 20 }}
            rowCount={contentsData?.total ?? 0}
            paginationMode="server"
            onPaginationModelChange={(model) => setPage(model.page + 1)}
            onRowClick={(params) => handleRowClick(params.row as IContent)}
            sx={{ cursor: 'pointer' }}
          />
        </CardContent>
      </Card>

      <PostDrawer state={postDrawer} setState={setPostDrawer} />
      <PostReviewDrawer state={reviewDrawer} setState={setReviewDrawer} />
      <QuickPost
        open={quickPostOpen}
        onClose={() => setQuickPostOpen(false)}
        onSuccess={() => { refetch(); }}
      />
    </>
  );
};

Posts.acl = [ACL.CONTENT.READ];

export default Posts;
