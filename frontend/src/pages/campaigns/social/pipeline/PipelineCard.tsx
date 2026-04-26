import { Box, Chip, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Draggable } from '@hello-pangea/dnd';
import { Creation } from 'mdi-material-ui';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import useAutoDraft from 'src/hooks/mutation/content/useAutoDraft';

const FORMAT_COLORS: Record<string, 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  reel: 'error',
  carousel: 'primary',
  story: 'warning',
  single_post: 'info',
  image: 'info',
  thread: 'secondary',
  poll: 'success',
  email: 'default',
};

const PRIORITY_COLORS: Record<string, string> = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#6b7280',
};

interface PipelineCardProps {
  item: IContent;
  index: number;
  onClick: (item: IContent) => void;
  onRefetch?: () => void;
}

const PipelineCard = ({ item, index, onClick, onRefetch }: PipelineCardProps) => {
  const format = (item as any).format || item.mediaType;
  const priority = (item as any).priority;
  const pipelineStage = (item as any).pipelineStage;
  const autoDraftMutation = useAutoDraft();

  const handleAutoDraft = (e: React.MouseEvent) => {
    e.stopPropagation();
    autoDraftMutation.mutate({
      ideaId: item._id,
      data: {},
      onSuccess: (res) => {
        toast.success('Draft generated!');
        onRefetch?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to auto-draft');
      },
    });
  };

  return (
    <Draggable draggableId={item._id} index={index}>
      {(provided, snapshot) => (
        <Box
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(item)}
          sx={{
            p: 2,
            mb: 1,
            borderRadius: 1,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: snapshot.isDragging ? 'primary.main' : 'divider',
            boxShadow: snapshot.isDragging ? 4 : 1,
            cursor: 'pointer',
            transition: 'box-shadow 0.2s',
            '&:hover': { boxShadow: 3 },
            borderLeft: priority ? `3px solid ${PRIORITY_COLORS[priority] || '#6b7280'}` : undefined,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="body2" fontWeight={600} noWrap sx={{ flex: 1 }}>
              {item.title}
            </Typography>
            {(pipelineStage === 'idea' || pipelineStage === 'brain_dump') && (
              <Tooltip title="Auto-Draft with AI">
                <IconButton
                  size="small"
                  onClick={handleAutoDraft}
                  disabled={autoDraftMutation.isPending}
                  sx={{ ml: 0.5, p: 0.3 }}
                >
                  {autoDraftMutation.isPending ? (
                    <CircularProgress size={14} />
                  ) : (
                    <Creation sx={{ fontSize: 16, color: 'secondary.main' }} />
                  )}
                </IconButton>
              </Tooltip>
            )}
          </Stack>

          {item.caption && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                mb: 1,
              }}
            >
              {item.caption}
            </Typography>
          )}

          {(item as any).brief && !item.caption && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                mb: 1,
                fontStyle: 'italic',
              }}
            >
              {(item as any).brief}
            </Typography>
          )}

          <Stack direction="row" spacing={0.5} flexWrap="wrap" alignItems="center">
            {format && (
              <Chip
                label={format.replace('_', ' ')}
                size="small"
                color={FORMAT_COLORS[format] || 'default'}
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
            )}
            {item.aiGenerated && (
              <Chip
                label="AI"
                size="small"
                variant="outlined"
                color="secondary"
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
            )}
            {item.scheduledAt && (
              <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto !important' }}>
                {dayjs(item.scheduledAt).format('MMM D, h:mm A')}
              </Typography>
            )}
          </Stack>

          {(item as any).tags?.length > 0 && (
            <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }} flexWrap="wrap">
              {(item as any).tags.slice(0, 3).map((tag: string) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.6rem', height: 18 }}
                />
              ))}
            </Stack>
          )}
        </Box>
      )}
    </Draggable>
  );
};

export default PipelineCard;
