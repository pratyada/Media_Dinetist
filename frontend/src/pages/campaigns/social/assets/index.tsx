import { Box, Button, Card, CardContent, CardHeader, Chip, Grid, IconButton, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ACL } from 'src/@core/utils/acl';
import useFetchAssets, { IAsset } from 'src/hooks/query/asset/useFetchAssets';
import useUploadAsset from 'src/hooks/mutation/asset/useUploadAsset';
import useDeleteAsset from 'src/hooks/mutation/asset/useDeleteAsset';
import { useAuth } from 'src/hooks/useAuth';
import { TrashCanOutline } from 'mdi-material-ui';

const AssetLibrary = () => {
  const auth = useAuth();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | undefined>();
  const [page, setPage] = useState(1);

  const { data: assetsData, refetch } = useFetchAssets({
    page,
    limit: 20,
    search: search || undefined,
    type: typeFilter,
  });

  const uploadMutation = useUploadAsset();
  const deleteMutation = useDeleteAsset();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);

      uploadMutation.mutate({
        data: formData,
        onSuccess: () => {
          toast.success(`${file.name} uploaded`);
          refetch();
        },
        onError: (err) => {
          toast.error(err.response?.data?.message ?? 'Upload failed');
        },
      });
    }

    e.target.value = '';
  };

  const handleDelete = (asset: IAsset) => {
    if (!confirm(`Delete ${asset.name}?`)) return;
    deleteMutation.mutate({
      id: asset._id,
      onSuccess: () => {
        toast.success('Asset deleted');
        refetch();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Delete failed');
      },
    });
  };

  const assets = assetsData?.data ?? [];
  const total = assetsData?.total ?? 0;

  return (
    <Card>
      <CardHeader
        title={
          <Grid container justifyContent="space-between" alignItems="center">
            <Grid item>
              <Typography variant="h6">Asset Library</Typography>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                component="label"
                disabled={!auth.user?.acls.includes(ACL.ASSET.ADD)}
              >
                + Upload
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                />
              </Button>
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
              placeholder="Search assets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {['all', 'image', 'video'].map((t) => (
                <Chip
                  key={t}
                  label={t.charAt(0).toUpperCase() + t.slice(1)}
                  color={typeFilter === t || (t === 'all' && !typeFilter) ? 'primary' : 'default'}
                  onClick={() => setTypeFilter(t === 'all' ? undefined : t)}
                />
              ))}
            </Box>
          </Grid>
        </Grid>

        {assets.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography color="text.secondary">
              No assets yet. Upload images and videos to get started.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {assets.map((asset) => (
              <Grid item xs={6} sm={4} md={3} key={asset._id}>
                <Box
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    overflow: 'hidden',
                    position: 'relative',
                    '&:hover .delete-btn': { opacity: 1 },
                  }}
                >
                  {asset.type === 'image' ? (
                    <Box
                      component="img"
                      src={asset.s3Url || `/api/asset/${asset._id}`}
                      alt={asset.name}
                      sx={{ width: '100%', height: 160, objectFit: 'cover' }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: '100%',
                        height: 160,
                        bgcolor: 'action.selected',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {asset.type.toUpperCase()}
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ p: 1 }}>
                    <Typography variant="caption" noWrap>
                      {asset.name}
                    </Typography>
                  </Box>
                  {auth.user?.acls.includes(ACL.ASSET.DELETE) && (
                    <IconButton
                      className="delete-btn"
                      size="small"
                      onClick={() => handleDelete(asset)}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        opacity: 0,
                        transition: 'opacity 0.2s',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': { bgcolor: 'error.main' },
                      }}
                    >
                      <TrashCanOutline fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        )}

        {total > 20 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, gap: 1 }}>
            <Button
              size="small"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Typography variant="body2" sx={{ alignSelf: 'center' }}>
              Page {page} of {Math.ceil(total / 20)}
            </Typography>
            <Button
              size="small"
              disabled={page >= Math.ceil(total / 20)}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

AssetLibrary.acl = [ACL.ASSET.READ];

export default AssetLibrary;
