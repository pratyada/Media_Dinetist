import { Box, Card, CardContent, CardHeader, Grid, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ACL } from 'src/@core/utils/acl';
import { axiosInstance } from 'src/configs/api';
import { QUERY_KEYS } from 'src/hooks/constants';

const Home = () => {
  const { data: pipelineData } = useQuery({
    queryKey: [QUERY_KEYS.CONTENT.FETCH_PIPELINE_COUNTS],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/content/pipeline-counts');
      return data;
    },
  });

  const { data: socialAccounts } = useQuery({
    queryKey: [QUERY_KEYS.SOCIAL_ACCOUNT.FETCH_LIST],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/social-account');
      return data;
    },
  });

  const stages = pipelineData?.data || [];
  const accounts = socialAccounts?.data || [];

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Typography variant="h5">Marketing Dashboard</Typography>
      </Grid>

      {/* Pipeline Overview */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Content Pipeline" />
          <CardContent>
            <Grid container spacing={4}>
              {stages.map((stage: { _id: string; count: number }) => (
                <Grid item xs={6} sm={3} key={stage._id}>
                  <Box
                    sx={{
                      p: 3,
                      borderRadius: 1,
                      bgcolor: 'action.hover',
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant="h4">{stage.count}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                      {stage._id?.replace(/_/g, ' ') || 'Unknown'}
                    </Typography>
                  </Box>
                </Grid>
              ))}
              {stages.length === 0 && (
                <Grid item xs={12}>
                  <Typography color="text.secondary">No content in pipeline yet. Start by creating content from the Pipeline page.</Typography>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Connected Accounts */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Connected Accounts" />
          <CardContent>
            {accounts.length > 0 ? (
              accounts.map((account: { _id: string; username: string; platform: string }) => (
                <Box key={account._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography>@{account.username}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                    {account.platform}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography color="text.secondary">No social accounts connected yet.</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Quick Links */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader title="Quick Actions" />
          <CardContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Use the sidebar to navigate to:
            </Typography>
            <Typography>Pipeline - Manage content workflow</Typography>
            <Typography>Posts - View and create posts</Typography>
            <Typography>Calendar - Scheduled content calendar</Typography>
            <Typography>Assets - Upload and manage media</Typography>
            <Typography>Templates - Email campaign templates</Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

Home.acl = [ACL.HOME.READ];

export default Home;
