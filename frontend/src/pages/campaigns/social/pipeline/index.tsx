import { Box, Button, Card, CardContent, CardHeader, Fab, Stack, Tooltip, Typography } from '@mui/material';
import { Brain } from 'mdi-material-ui';
import { useState } from 'react';
import { ACL } from 'src/@core/utils/acl';
import useFetchPipeline from 'src/hooks/query/content/useFetchPipeline';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import PipelineBoard from './PipelineBoard';
import PipelineFilters from './PipelineFilters';
import ContentDetailDrawer, { IContentDetailDrawerState } from './ContentDetailDrawer';
import AiBrainPanel, { IAiBrainPanelState } from './AiBrainPanel';

const Pipeline = () => {
  const [format, setFormat] = useState('');
  const [platform, setPlatform] = useState('');
  const [search, setSearch] = useState('');
  const [detailDrawer, setDetailDrawer] = useState<IContentDetailDrawerState>({ open: false });
  const [brainPanel, setBrainPanel] = useState<IAiBrainPanelState>({ open: false });

  const { data, refetch, isLoading } = useFetchPipeline({
    format: format || undefined,
    platform: platform || undefined,
    search: search || undefined,
  });

  const handleCardClick = (item: IContent) => {
    setDetailDrawer({
      open: true,
      data: item,
      fn: { onSuccess: () => refetch() },
    });
  };

  const openAiBrain = () => {
    setBrainPanel({
      open: true,
      fn: { onSuccess: () => refetch() },
    });
  };

  return (
    <Box>
      <Card>
        <CardHeader
          title={
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography variant="h6" fontWeight={700}>
                  Content Pipeline
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<Brain />}
                  onClick={openAiBrain}
                  sx={{ borderRadius: 2 }}
                >
                  AI Brain
                </Button>
              </Stack>
              <PipelineFilters
                format={format}
                platform={platform}
                search={search}
                onFormatChange={setFormat}
                onPlatformChange={setPlatform}
                onSearchChange={setSearch}
              />
            </Stack>
          }
        />
        <CardContent sx={{ pt: 0 }}>
          {isLoading ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography color="text.secondary">Loading pipeline...</Typography>
            </Box>
          ) : data ? (
            <PipelineBoard
              data={data}
              onRefetch={refetch}
              onCardClick={handleCardClick}
            />
          ) : (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography color="text.secondary">
                No pipeline data. Start by adding a brain dump or use AI Brain to generate ideas!
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Floating AI Brain button */}
      <Tooltip title="AI Brain" placement="left">
        <Fab
          color="primary"
          onClick={openAiBrain}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000,
          }}
        >
          <Brain />
        </Fab>
      </Tooltip>

      <ContentDetailDrawer state={detailDrawer} setState={setDetailDrawer} />
      <AiBrainPanel state={brainPanel} setState={setBrainPanel} />
    </Box>
  );
};

Pipeline.acl = [ACL.CONTENT.READ];

export default Pipeline;
