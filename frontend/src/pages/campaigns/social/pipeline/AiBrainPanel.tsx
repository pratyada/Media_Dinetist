import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Close,
  Lightbulb,
  Creation,
  Brain,
} from 'mdi-material-ui';
import { useState } from 'react';
import toast from 'react-hot-toast';
import useGenerateIdeas from 'src/hooks/mutation/content/useGenerateIdeas';
import useProcessBrainDump from 'src/hooks/mutation/content/useProcessBrainDump';
import useFetchAiSuggestions from 'src/hooks/query/content/useFetchAiSuggestions';

export interface IAiBrainPanelState {
  open: boolean;
  fn?: {
    onSuccess?: () => void;
  };
}

interface AiBrainPanelProps {
  state: IAiBrainPanelState;
  setState: (state: IAiBrainPanelState) => void;
}

const AiBrainPanel = ({ state, setState }: AiBrainPanelProps) => {
  // Generate Ideas state
  const [ideaContext, setIdeaContext] = useState('');
  const [ideaPlatform, setIdeaPlatform] = useState('');
  const [ideaFormat, setIdeaFormat] = useState('');

  // Process Brain Dump state
  const [brainDumpText, setBrainDumpText] = useState('');

  const generateIdeasMutation = useGenerateIdeas();
  const processBrainDumpMutation = useProcessBrainDump();
  const { data: suggestions } = useFetchAiSuggestions();

  const handleClose = () => setState({ open: false });

  const handleGenerateIdeas = () => {
    generateIdeasMutation.mutate({
      data: {
        context: ideaContext || undefined,
        platform: ideaPlatform || undefined,
        preferredFormat: ideaFormat || undefined,
      },
      onSuccess: (res) => {
        toast.success(res.message || 'Ideas generated!');
        setIdeaContext('');
        state.fn?.onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to generate ideas');
      },
    });
  };

  const handleProcessBrainDump = () => {
    if (!brainDumpText.trim()) return;

    processBrainDumpMutation.mutate({
      data: { text: brainDumpText },
      onSuccess: (res) => {
        toast.success(res.message || 'Brain dump processed!');
        setBrainDumpText('');
        state.fn?.onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to process');
      },
    });
  };

  return (
    <Drawer
      anchor="right"
      open={state.open}
      onClose={handleClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 480 } } }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Brain sx={{ color: 'primary.main' }} />
            <Typography variant="h6" fontWeight={700}>
              AI Brain
            </Typography>
          </Stack>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {/* ─── AI Suggestions ──────────────────────────────── */}
        {suggestions && suggestions.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
              <Lightbulb sx={{ fontSize: 20, color: 'warning.main' }} />
              <Typography variant="subtitle2" fontWeight={700}>
                Suggestions
              </Typography>
            </Stack>
            <Stack spacing={1}>
              {suggestions.map((suggestion, i) => (
                <Alert
                  key={i}
                  severity="info"
                  variant="outlined"
                  sx={{ py: 0.5, '& .MuiAlert-message': { fontSize: '0.8rem' } }}
                >
                  {suggestion}
                </Alert>
              ))}
            </Stack>
          </Box>
        )}

        <Divider sx={{ mb: 3 }} />

        {/* ─── Generate Ideas ──────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
            <Creation sx={{ fontSize: 20, color: 'secondary.main' }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Generate Content Ideas
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            AI analyzes your property, recent posts, and trends to suggest 5-8 content ideas.
          </Typography>

          <Stack spacing={2}>
            <TextField
              fullWidth
              size="small"
              multiline
              maxRows={3}
              placeholder="Optional context: e.g. 'Weekend sold out', 'New menu launch', 'Monsoon season'..."
              value={ideaContext}
              onChange={(e) => setIdeaContext(e.target.value)}
            />

            <Stack direction="row" spacing={1}>
              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>Platform</InputLabel>
                <Select
                  value={ideaPlatform}
                  label="Platform"
                  onChange={(e) => setIdeaPlatform(e.target.value)}
                >
                  <MenuItem value="">Any</MenuItem>
                  <MenuItem value="instagram">Instagram</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="whatsapp">WhatsApp</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>Format</InputLabel>
                <Select
                  value={ideaFormat}
                  label="Format"
                  onChange={(e) => setIdeaFormat(e.target.value)}
                >
                  <MenuItem value="">Any</MenuItem>
                  <MenuItem value="reel">Reel</MenuItem>
                  <MenuItem value="carousel">Carousel</MenuItem>
                  <MenuItem value="story">Story</MenuItem>
                  <MenuItem value="single_post">Single Post</MenuItem>
                  <MenuItem value="poll">Poll</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <Button
              variant="contained"
              color="primary"
              onClick={handleGenerateIdeas}
              disabled={generateIdeasMutation.isPending}
              startIcon={
                generateIdeasMutation.isPending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Creation />
                )
              }
              fullWidth
            >
              {generateIdeasMutation.isPending
                ? 'Generating Ideas...'
                : 'Generate Ideas'}
            </Button>

            {generateIdeasMutation.data && (
              <Alert severity="success" sx={{ mt: 1 }}>
                {generateIdeasMutation.data.message} — Check the "Ideas" column in the pipeline.
              </Alert>
            )}
          </Stack>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* ─── Process Brain Dump ──────────────────────────── */}
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
            <Brain sx={{ fontSize: 20, color: 'primary.main' }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Process Brain Dump
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Paste a messy brain dump — AI will split it into structured content ideas with format, priority, and tags.
          </Typography>

          <Stack spacing={2}>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={4}
              placeholder="Paste your brain dump here...&#10;&#10;e.g. 'should do a reel about the new rooftop view, also the chef special thali is amazing need to post about it, maybe a carousel of room types for the weekend offer, oh and the sunset pics from yesterday were insane'"
              value={brainDumpText}
              onChange={(e) => setBrainDumpText(e.target.value)}
            />

            <Button
              variant="outlined"
              color="primary"
              onClick={handleProcessBrainDump}
              disabled={!brainDumpText.trim() || processBrainDumpMutation.isPending}
              startIcon={
                processBrainDumpMutation.isPending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Brain />
                )
              }
              fullWidth
            >
              {processBrainDumpMutation.isPending
                ? 'Processing...'
                : 'Process into Ideas'}
            </Button>

            {processBrainDumpMutation.data && (
              <Alert severity="success" sx={{ mt: 1 }}>
                {processBrainDumpMutation.data.message} — Check the "Ideas" column.
              </Alert>
            )}
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
};

export default AiBrainPanel;
