import {
  Box,
  Button,
  Chip,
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
import { Close } from 'mdi-material-ui';
import dayjs from 'dayjs';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import useMoveContent from 'src/hooks/mutation/content/useMoveContent';

const STAGE_OPTIONS = [
  { value: 'brain_dump', label: 'Brain Dump' },
  { value: 'idea', label: 'Idea' },
  { value: 'draft', label: 'Draft' },
  { value: 'needs_review', label: 'Needs Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'posted', label: 'Posted' },
  { value: 'archive', label: 'Archive' },
];

export interface IContentDetailDrawerState {
  open: boolean;
  data?: IContent;
  fn?: {
    onSuccess?: () => void;
  };
}

interface ContentDetailDrawerProps {
  state: IContentDetailDrawerState;
  setState: (state: IContentDetailDrawerState) => void;
}

const ContentDetailDrawer = ({ state, setState }: ContentDetailDrawerProps) => {
  const item = state.data;
  const moveMutation = useMoveContent();
  const [selectedStage, setSelectedStage] = useState('');

  const handleClose = () => setState({ open: false });

  const handleMoveToStage = () => {
    if (!item || !selectedStage) return;

    moveMutation.mutate({
      id: item._id,
      data: { pipelineStage: selectedStage },
      onSuccess: () => {
        toast.success(`Moved to ${selectedStage.replace('_', ' ')}`);
        state.fn?.onSuccess?.();
        handleClose();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to move');
      },
    });
  };

  if (!item) return null;

  const format = (item as any).format || item.mediaType;
  const priority = (item as any).priority;
  const brief = (item as any).brief;
  const tags = (item as any).tags || [];
  const pipelineStage = (item as any).pipelineStage;

  return (
    <Drawer
      anchor="right"
      open={state.open}
      onClose={handleClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 450 } } }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            Content Details
          </Typography>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* Title */}
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
          {item.title}
        </Typography>

        {/* Meta chips */}
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap">
          {pipelineStage && (
            <Chip label={pipelineStage.replace('_', ' ')} size="small" color="primary" />
          )}
          {format && (
            <Chip label={format.replace('_', ' ')} size="small" variant="outlined" />
          )}
          {priority && (
            <Chip label={priority} size="small" color={priority === 'urgent' ? 'error' : priority === 'high' ? 'warning' : 'default'} />
          )}
          <Chip label={item.status} size="small" variant="outlined" />
        </Stack>

        {/* Brief */}
        {brief && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              BRAIN DUMP
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic', bgcolor: 'grey.50', p: 1.5, borderRadius: 1 }}>
              {brief}
            </Typography>
          </Box>
        )}

        {/* Caption */}
        {item.caption && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              CAPTION
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
              {item.caption}
            </Typography>
          </Box>
        )}

        {/* Hashtags */}
        {item.hashtags?.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              HASHTAGS
            </Typography>
            <Typography variant="body2" color="primary" sx={{ mt: 0.5 }}>
              {item.hashtags.map((h) => `#${h}`).join(' ')}
            </Typography>
          </Box>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              TAGS
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }} flexWrap="wrap">
              {tags.map((tag: string) => (
                <Chip key={tag} label={tag} size="small" variant="outlined" />
              ))}
            </Stack>
          </Box>
        )}

        {/* Schedule */}
        {item.scheduledAt && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              SCHEDULED
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {dayjs(item.scheduledAt).format('DD MMM YYYY, h:mm A')}
            </Typography>
          </Box>
        )}

        {/* Notes */}
        {item.notes && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              NOTES
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {item.notes}
            </Typography>
          </Box>
        )}

        {/* Created */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Created {dayjs(item.createdAt).format('DD MMM YYYY, h:mm A')}
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Move to Stage */}
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Move to Stage
        </Typography>
        <Stack direction="row" spacing={1}>
          <FormControl size="small" sx={{ flex: 1 }}>
            <InputLabel>Stage</InputLabel>
            <Select
              value={selectedStage}
              label="Stage"
              onChange={(e) => setSelectedStage(e.target.value)}
            >
              {STAGE_OPTIONS.map((s) => (
                <MenuItem key={s.value} value={s.value} disabled={s.value === pipelineStage}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            onClick={handleMoveToStage}
            disabled={!selectedStage || moveMutation.isPending}
          >
            Move
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
};

export default ContentDetailDrawer;
