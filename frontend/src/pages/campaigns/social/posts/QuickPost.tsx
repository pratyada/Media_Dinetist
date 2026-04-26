import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Close from 'mdi-material-ui/Close';
import AutoFix from 'mdi-material-ui/AutoFix';
import Camera from 'mdi-material-ui/Camera';
import ImageOutline from 'mdi-material-ui/ImageOutline';
import Send from 'mdi-material-ui/Send';
import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetchSocialAccounts from 'src/hooks/query/social-account/useFetchSocialAccounts';
import useCreateContent from 'src/hooks/mutation/content/useCreateContent';
import useGenerateCaption from 'src/hooks/mutation/content/useGenerateCaption';
import useUploadAsset from 'src/hooks/mutation/asset/useUploadAsset';
import { axiosInstance } from 'src/configs/api';

interface QuickPostProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function QuickPost({ open, onClose, onSuccess }: QuickPostProps) {
  const { data: accounts = [] } = useFetchSocialAccounts();
  const createMutation = useCreateContent();
  const captionMutation = useGenerateCaption();
  const uploadMutation = useUploadAsset();

  const [step, setStep] = useState<'media' | 'caption' | 'posting'>('media');
  const [socialAccountId, setSocialAccountId] = useState(accounts[0]?._id ?? '');
  const [uploadedAsset, setUploadedAsset] = useState<{ _id: string; s3Url: string; type: string } | null>(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [aiTopic, setAiTopic] = useState('');

  const handleClose = () => {
    setStep('media');
    setUploadedAsset(null);
    setCaption('');
    setHashtags([]);
    setAiTopic('');
    onClose();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    uploadMutation.mutate({
      data: formData,
      onSuccess: (res) => {
        setUploadedAsset(res.data);
        setStep('caption');
        toast.success('Photo ready!');
      },
      onError: (_err) => { toast.error('Upload failed'); },
    });

    e.target.value = '';
  };

  const handleGenerateCaption = () => {
    if (!aiTopic.trim()) return;

    captionMutation.mutate({
      data: {
        topic: aiTopic,
        socialAccountId: socialAccountId || undefined,
      },
      onSuccess: (result) => {
        setCaption(result.caption);
        setHashtags(result.hashtags);
        toast.success('Caption ready!');
      },
      onError: (_err) => { toast.error('Generation failed'); },
    });
  };

  const handlePublish = async () => {
    if (!socialAccountId) return toast.error('Select an account');
    if (!uploadedAsset) return toast.error('Add a photo first');

    setStep('posting');

    createMutation.mutate({
      data: {
        title: aiTopic || `Quick post ${new Date().toLocaleDateString()}`,
        caption,
        hashtags,
        mediaType: uploadedAsset.type === 'video' ? 'reel' : 'image',
        mediaAssets: [uploadedAsset._id],
        socialAccountId,
        status: 'approved',
        aiGenerated: captionMutation.isSuccess,
      },
      onSuccess: async (res) => {
        try {
          await axiosInstance.post(`/content/${res.data.id}/publish`);
          toast.success('Publishing to Instagram!');
        } catch {
          toast.success('Saved! Publish from posts list.');
        }
        handleClose();
        onSuccess?.();
      },
      onError: (_err) => {
        toast.error('Failed to save post');
        setStep('caption');
      },
    });
  };

  const selectedAccount = accounts.find((a) => a._id === socialAccountId);
  const isLoading = uploadMutation.isPending || createMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          position: { xs: 'fixed', sm: 'relative' },
          bottom: { xs: 0 },
          m: { xs: 0 },
          borderRadius: { xs: '16px 16px 0 0', sm: 2 },
          maxHeight: { xs: '90vh' },
          width: { xs: '100%' },
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, pt: 2 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Quick Post
        </Typography>
        <IconButton size="small" onClick={handleClose}>
          <Close />
        </IconButton>
      </Stack>

      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Account selector — always visible */}
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel>Account</InputLabel>
          <Select
            value={socialAccountId}
            onChange={(e) => setSocialAccountId(e.target.value)}
            label="Account"
          >
            {accounts.map((acc) => (
              <MenuItem key={acc._id} value={acc._id}>
                @{acc.accountName}{acc.label ? ` (${acc.label})` : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Step 1: Media selection */}
        {step === 'media' && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            {uploadMutation.isPending ? (
              <Stack alignItems="center" gap={2}>
                <CircularProgress size={40} />
                <Typography variant="body2" color="text.secondary">
                  Uploading...
                </Typography>
              </Stack>
            ) : (
              <Stack gap={2}>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  component="label"
                  startIcon={<Camera />}
                  sx={{ py: 2 }}
                >
                  Take Photo
                  <input type="file" hidden accept="image/*" capture="environment" onChange={handleFileSelect} />
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  fullWidth
                  component="label"
                  startIcon={<ImageOutline />}
                  sx={{ py: 2 }}
                >
                  Choose from Gallery
                  <input type="file" hidden accept="image/*,video/*" onChange={handleFileSelect} />
                </Button>
              </Stack>
            )}
          </Box>
        )}

        {/* Step 2: Caption */}
        {step === 'caption' && (
          <Stack gap={2}>
            {/* Photo preview */}
            {uploadedAsset && uploadedAsset.type !== 'video' && (
              <Box sx={{ borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
                <Box
                  component="img"
                  src={uploadedAsset.s3Url}
                  sx={{ width: '100%', height: 200, objectFit: 'cover' }}
                />
                <IconButton
                  size="small"
                  onClick={() => { setUploadedAsset(null); setStep('media'); }}
                  sx={{
                    position: 'absolute', top: 4, right: 4,
                    bgcolor: 'rgba(0,0,0,0.5)', color: 'white',
                    '&:hover': { bgcolor: 'error.main' },
                  }}
                >
                  <Close sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            )}

            {/* AI generate */}
            <Stack direction="row" gap={1}>
              <TextField
                fullWidth
                size="small"
                placeholder="What's this about? (for AI caption)"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
              />
              <Button
                variant="contained"
                size="small"
                onClick={handleGenerateCaption}
                disabled={captionMutation.isPending || !aiTopic.trim()}
                sx={{ minWidth: 44 }}
              >
                {captionMutation.isPending ? <CircularProgress size={18} /> : <AutoFix />}
              </Button>
            </Stack>

            {/* Caption */}
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Write caption or use AI above..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              size="small"
            />

            {/* Hashtags */}
            <Autocomplete
              multiple
              freeSolo
              size="small"
              options={[]}
              value={hashtags}
              onChange={(_, v) => setHashtags(v)}
              renderTags={(value, getTagProps) =>
                value.map((tag, idx) => (
                  <Chip
                    {...getTagProps({ index: idx })}
                    key={tag}
                    label={tag.startsWith('#') ? tag : `#${tag}`}
                    size="small"
                  />
                ))
              }
              renderInput={(params) => (
                <TextField {...params} placeholder="Hashtags (press Enter)" />
              )}
            />

            {/* Preview snippet */}
            {caption && (
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 0.5, display: 'block' }}>
                  Preview
                </Typography>
                <Typography variant="body2" sx={{ fontSize: 12 }}>
                  <strong>{selectedAccount?.accountName ?? 'account'}</strong>{' '}
                  {caption.length > 120 ? caption.slice(0, 120) + '...' : caption}
                </Typography>
                {hashtags.length > 0 && (
                  <Typography variant="caption" color="primary.main" sx={{ mt: 0.3, display: 'block' }}>
                    {hashtags.slice(0, 5).map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}
                  </Typography>
                )}
              </Box>
            )}

            {/* Publish */}
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handlePublish}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={18} /> : <Send />}
              sx={{ py: 1.5 }}
            >
              {isLoading ? 'Publishing...' : 'Post Now'}
            </Button>
          </Stack>
        )}

        {/* Step 3: Posting */}
        {step === 'posting' && (
          <Stack alignItems="center" gap={2} sx={{ py: 6 }}>
            <CircularProgress size={48} />
            <Typography variant="body1" fontWeight={600}>
              Publishing to Instagram...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This takes a few seconds
            </Typography>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
