import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { styled, BoxProps } from '@mui/material';
import Close from 'mdi-material-ui/Close';
import Send from 'mdi-material-ui/Send';
import { useState } from 'react';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { ACL } from 'src/@core/utils/acl';
import { useAuth } from 'src/hooks/useAuth';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import useUpdateContentStatus from 'src/hooks/mutation/content/useUpdateContentStatus';
import { axiosInstance } from 'src/configs/api';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'> = {
  draft: 'default',
  review: 'info',
  approved: 'primary',
  scheduled: 'warning',
  publishing: 'info',
  published: 'success',
  failed: 'error',
};

export type IPostReviewDrawerState = ISidebarType<IContent, void>;

interface PostReviewDrawerProps extends ISidebarPropType<IPostReviewDrawerState> {}

export default function PostReviewDrawer({ state, setState }: PostReviewDrawerProps) {
  const auth = useAuth();
  const post = state.data;
  const statusMutation = useUpdateContentStatus();
  const [notes, setNotes] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');

  if (!post) return null;

  const handleClose = () => {
    setState({ open: false });
    setNotes('');
    setScheduleDate('');
  };

  const handleStatusChange = (newStatus: string) => {
    statusMutation.mutate({
      id: post._id,
      data: { status: newStatus, notes: notes || undefined },
      onSuccess: () => {
        toast.success(`Status changed to ${newStatus}`);
        handleClose();
        state.fn?.onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Update failed');
      },
    });
  };

  const handlePublish = async () => {
    try {
      await axiosInstance.post(`/content/${post._id}/publish`);
      toast.success('Publishing to Instagram...');
      handleClose();
      state.fn?.onSuccess?.();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Publish failed');
    }
  };

  const handleSchedule = async () => {
    if (!scheduleDate) return toast.error('Pick a date and time');
    try {
      await axiosInstance.post(`/content/${post._id}/schedule`, {
        scheduledAt: new Date(scheduleDate).toISOString(),
      });
      toast.success('Post scheduled!');
      handleClose();
      state.fn?.onSuccess?.();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Schedule failed');
    }
  };

  const canApprove = auth.user?.acls.includes(ACL.CONTENT.APPROVE);
  const canPublish = auth.user?.acls.includes(ACL.CONTENT.PUBLISH);
  const canEdit = auth.user?.acls.includes(ACL.CONTENT.UPDATE);

  return (
    <Drawer
      open={state.open}
      anchor="right"
      onClose={handleClose}
      sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 480 } } }}
    >
      <Header>
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="h6" fontWeight={700}>
            Post Details
          </Typography>
          <Chip
            label={post.status}
            size="small"
            color={STATUS_COLORS[post.status] ?? 'default'}
          />
        </Stack>
        <IconButton size="small" onClick={handleClose}>
          <Close />
        </IconButton>
      </Header>

      <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
        {/* Post info */}
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
          {post.title}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
          Created {dayjs(post.createdAt).format('DD MMM YYYY, h:mm A')}
          {post.aiGenerated && ' | AI Generated'}
        </Typography>

        <Divider sx={{ my: 2 }} />

        {/* Caption preview */}
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Caption
        </Typography>
        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1, mb: 2 }}>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {post.caption || '(No caption)'}
          </Typography>
          {post.hashtags?.length > 0 && (
            <Typography variant="body2" color="primary.main" sx={{ mt: 1 }}>
              {post.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}
            </Typography>
          )}
        </Box>

        {/* Media info */}
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Media
        </Typography>
        <Stack direction="row" gap={1} sx={{ mb: 2 }}>
          <Chip label={post.mediaType} size="small" variant="outlined" />
          <Chip label={`${post.mediaAssets?.length ?? 0} asset(s)`} size="small" variant="outlined" />
        </Stack>

        {/* Schedule info */}
        {post.scheduledAt && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
              Scheduled For
            </Typography>
            <Typography variant="body2">
              {dayjs(post.scheduledAt).format('DD MMM YYYY, h:mm A')}
            </Typography>
          </Box>
        )}

        {post.publishedAt && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
              Published
            </Typography>
            <Typography variant="body2">
              {dayjs(post.publishedAt).format('DD MMM YYYY, h:mm A')}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Review notes */}
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Review Notes
        </Typography>

        {post.notes && (
          <Box sx={{ p: 1.5, bgcolor: 'warning.light', borderRadius: 1, mb: 1.5, opacity: 0.9 }}>
            <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 0.3 }}>
              Previous feedback:
            </Typography>
            <Typography variant="body2">{post.notes}</Typography>
          </Box>
        )}

        {canEdit && post.status !== 'published' && (
          <TextField
            fullWidth
            multiline
            rows={2}
            size="small"
            placeholder="Add feedback or notes for the team..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            sx={{ mb: 2 }}
          />
        )}

        {/* Schedule picker */}
        {post.status !== 'published' && post.status !== 'publishing' && canPublish && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Schedule
            </Typography>
            <Stack direction="row" gap={1}>
              <TextField
                fullWidth
                size="small"
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <Button
                variant="outlined"
                size="small"
                onClick={handleSchedule}
                disabled={!scheduleDate}
                sx={{ minWidth: 90 }}
              >
                Schedule
              </Button>
            </Stack>
          </Box>
        )}
      </Box>

      {/* Action buttons based on current status */}
      {post.status !== 'published' && post.status !== 'publishing' && (
        <Box sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Stack gap={1.5}>
            {/* DRAFT → can submit for review or approve directly */}
            {post.status === 'draft' && (
              <Stack direction="row" gap={1}>
                {canEdit && (
                  <Button
                    fullWidth
                    variant="outlined"
                    color="info"
                    onClick={() => handleStatusChange('review')}
                    disabled={statusMutation.isPending}
                  >
                    Submit for Review
                  </Button>
                )}
                {canApprove && (
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => handleStatusChange('approved')}
                    disabled={statusMutation.isPending}
                  >
                    Approve
                  </Button>
                )}
              </Stack>
            )}

            {/* REVIEW → can reject back to draft or approve */}
            {post.status === 'review' && canApprove && (
              <Stack direction="row" gap={1}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="warning"
                  onClick={() => handleStatusChange('draft')}
                  disabled={statusMutation.isPending}
                >
                  Reject to Draft
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleStatusChange('approved')}
                  disabled={statusMutation.isPending}
                >
                  Approve
                </Button>
              </Stack>
            )}

            {/* APPROVED or FAILED → can publish */}
            {(post.status === 'approved' || post.status === 'failed') && canPublish && (
              <Button
                fullWidth
                variant="contained"
                startIcon={<Send />}
                onClick={handlePublish}
              >
                Publish Now
              </Button>
            )}

            {/* SCHEDULED → can cancel (back to approved) */}
            {post.status === 'scheduled' && canApprove && (
              <Button
                fullWidth
                variant="outlined"
                color="warning"
                onClick={() => handleStatusChange('approved')}
                disabled={statusMutation.isPending}
              >
                Cancel Schedule
              </Button>
            )}
          </Stack>
        </Box>
      )}
    </Drawer>
  );
}
