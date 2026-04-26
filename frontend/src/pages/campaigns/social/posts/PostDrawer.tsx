import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { BoxProps } from '@mui/material';
import Close from 'mdi-material-ui/Close';
import ImageOutline from 'mdi-material-ui/ImageOutline';
import AutoFix from 'mdi-material-ui/AutoFix';
import Creation from 'mdi-material-ui/Creation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ISidebarPropType, ISidebarType } from 'src/@core/utils/types';
import useFetchSocialAccounts from 'src/hooks/query/social-account/useFetchSocialAccounts';
import useFetchAssets, { IAsset } from 'src/hooks/query/asset/useFetchAssets';
import useCreateContent from 'src/hooks/mutation/content/useCreateContent';
import useGenerateCaption from 'src/hooks/mutation/content/useGenerateCaption';
import useGenerateImage from 'src/hooks/mutation/content/useGenerateImage';
import useUploadAsset from 'src/hooks/mutation/asset/useUploadAsset';

const Header = styled(Box)<BoxProps>(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(3, 4),
  justifyContent: 'space-between',
  backgroundColor: theme.palette.background.default,
}));

export type IPostDrawerStateType = ISidebarType<undefined, void>;

interface PostDrawerProps extends ISidebarPropType<IPostDrawerStateType> {}

export default function PostDrawer({ state, setState }: PostDrawerProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { data: accounts = [] } = useFetchSocialAccounts();
  const { data: assetsData, refetch: refetchAssets } = useFetchAssets({ limit: 50 });
  const createMutation = useCreateContent();
  const captionMutation = useGenerateCaption();
  const imageMutation = useGenerateImage();
  const uploadMutation = useUploadAsset();

  // Form state
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [mediaType, setMediaType] = useState<string>('image');
  const [selectedAssets, setSelectedAssets] = useState<IAsset[]>([]);
  const [socialAccountId, setSocialAccountId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [showAssetPicker, setShowAssetPicker] = useState(false);

  // AI generation state
  const [aiTopic, setAiTopic] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiAlternatives, setAiAlternatives] = useState<string[]>([]);

  // AI image generation state
  const [showImageGen, setShowImageGen] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageSize, setImageSize] = useState<'1024x1024' | '1024x1536' | '1536x1024'>('1024x1024');
  const [imageQuality, setImageQuality] = useState<'low' | 'medium' | 'high'>('low');

  const assets = assetsData?.data ?? [];

  const handleClose = () => {
    setState({ open: false });
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setCaption('');
    setHashtags([]);
    setMediaType('image');
    setSelectedAssets([]);
    setSocialAccountId('');
    setScheduledAt('');
    setAiTopic('');
    setShowAiPanel(false);
    setAiAlternatives([]);
    setShowAssetPicker(false);
    setShowImageGen(false);
    setImagePrompt('');
    setImageSize('1024x1024');
    setImageQuality('low');
  };

  const handleGenerateCaption = () => {
    if (!aiTopic.trim()) {
      toast.error('Enter a topic for AI generation');
      return;
    }

    captionMutation.mutate({
      data: {
        topic: aiTopic,
        socialAccountId: socialAccountId || undefined,
      },
      onSuccess: (result) => {
        setCaption(result.caption);
        setHashtags(result.hashtags);
        setAiAlternatives(result.alternativeCaptions ?? []);
        toast.success('Caption generated!');
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Caption generation failed');
      },
    });
  };

  const handleGenerateImage = () => {
    if (!imagePrompt.trim()) {
      toast.error('Describe the image you want');
      return;
    }

    imageMutation.mutate({
      data: {
        prompt: imagePrompt,
        quality: imageQuality,
        size: imageSize,
      },
      onSuccess: (result) => {
        // Refetch assets to get the new AI-generated image
        refetchAssets().then(() => {
          // Find and select the new asset
          toast.success('Image generated and saved to library!');
        });
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Image generation failed');
      },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);

      uploadMutation.mutate({
        data: formData,
        onSuccess: (res) => {
          setSelectedAssets((prev) => [...prev, res.data]);
          refetchAssets();
          toast.success(`${file.name} uploaded`);
        },
        onError: (_err) => { toast.error('Upload failed'); },
      });
    }
    e.target.value = '';
  };

  const handleSaveDraft = () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    createMutation.mutate({
      data: {
        title,
        caption,
        hashtags,
        mediaType: mediaType as any,
        mediaAssets: selectedAssets.map((a) => a._id),
        socialAccountId: socialAccountId || undefined,
        scheduledAt: scheduledAt || undefined,
        status: 'draft',
        aiGenerated: captionMutation.isSuccess,
        aiPrompt: aiTopic || undefined,
      },
      onSuccess: () => {
        toast.success('Post saved as draft');
        handleClose();
        state.fn?.onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Save failed');
      },
    });
  };

  const handleSaveAndPublish = () => {
    if (!title.trim()) return toast.error('Title is required');
    if (!socialAccountId) return toast.error('Select an Instagram account');
    if (!selectedAssets.length) return toast.error('Add at least one image or video');

    createMutation.mutate({
      data: {
        title,
        caption,
        hashtags,
        mediaType: mediaType as any,
        mediaAssets: selectedAssets.map((a) => a._id),
        socialAccountId,
        status: 'approved',
        aiGenerated: captionMutation.isSuccess,
        aiPrompt: aiTopic || undefined,
      },
      onSuccess: async (res) => {
        // Immediately publish
        try {
          const { axiosInstance } = await import('src/configs/api');
          await axiosInstance.post(`/content/${res.data.id}/publish`);
          toast.success('Publishing to Instagram...');
        } catch {
          toast.success('Post saved. Publish from the posts list.');
        }
        handleClose();
        state.fn?.onSuccess?.();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Save failed');
      },
    });
  };

  const selectedAccount = accounts.find((a) => a._id === socialAccountId);

  return (
    <Drawer
      open={state.open}
      anchor="right"
      onClose={handleClose}
      sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 520 } } }}
    >
      <Header>
        <Typography variant="h6" fontWeight={700}>
          Create Post
        </Typography>
        <IconButton size="small" onClick={handleClose}>
          <Close />
        </IconButton>
      </Header>

      <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
        <Grid container spacing={3}>
          {/* Instagram Account Selector */}
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Instagram Account</InputLabel>
              <Select
                value={socialAccountId}
                onChange={(e) => setSocialAccountId(e.target.value)}
                label="Instagram Account"
              >
                {accounts.map((acc) => (
                  <MenuItem key={acc._id} value={acc._id}>
                    @{acc.accountName}
                    {acc.label ? ` (${acc.label})` : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {selectedAccount?.tone && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                Tone: {selectedAccount.tone} | Theme: {selectedAccount.theme || 'Not set'}
              </Typography>
            )}
          </Grid>

          {/* Title */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              label="Post Title (internal)"
              placeholder="e.g. Weekend brunch promo, Room showcase"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Grid>

          {/* Media Type */}
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Media Type</InputLabel>
              <Select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value)}
                label="Media Type"
              >
                <MenuItem value="image">Single Image</MenuItem>
                <MenuItem value="carousel">Carousel (multiple)</MenuItem>
                <MenuItem value="reel">Reel (video)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Media Selection */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Media
            </Typography>

            {/* Selected assets preview */}
            {selectedAssets.length > 0 && (
              <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 1.5 }}>
                {selectedAssets.map((asset) => (
                  <Box
                    key={asset._id}
                    sx={{
                      position: 'relative',
                      width: 80,
                      height: 80,
                      borderRadius: 1,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    {asset.type === 'image' ? (
                      <Box
                        component="img"
                        src={asset.s3Url}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: '100%',
                          height: '100%',
                          bgcolor: 'action.selected',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography variant="caption">Video</Typography>
                      </Box>
                    )}
                    <IconButton
                      size="small"
                      onClick={() =>
                        setSelectedAssets((prev) => prev.filter((a) => a._id !== asset._id))
                      }
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        p: 0.3,
                        '&:hover': { bgcolor: 'error.main' },
                      }}
                    >
                      <Close sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            )}

            <Stack direction="row" gap={1}>
              <Button
                size="small"
                variant="outlined"
                component="label"
                startIcon={<ImageOutline />}
              >
                Upload
                <input
                  type="file"
                  hidden
                  multiple={mediaType === 'carousel'}
                  accept={mediaType === 'reel' ? 'video/*' : 'image/*,video/*'}
                  onChange={handleFileUpload}
                />
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={() => setShowAssetPicker(!showAssetPicker)}
              >
                Pick from Library
              </Button>
              <Button
                size="small"
                variant={showImageGen ? 'contained' : 'outlined'}
                color="secondary"
                startIcon={<Creation />}
                onClick={() => setShowImageGen(!showImageGen)}
              >
                AI Image
              </Button>
            </Stack>

            {/* AI Image Generator */}
            {showImageGen && (
              <Box sx={{ mt: 1.5, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Describe the image"
                  placeholder="e.g. cozy cafe with warm lighting, text: Weekend Brunch 20% Off"
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  multiline
                  rows={2}
                  sx={{ mb: 1.5 }}
                />
                <Stack direction="row" gap={1} sx={{ mb: 1.5 }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Size</InputLabel>
                    <Select value={imageSize} onChange={(e) => setImageSize(e.target.value as any)} label="Size">
                      <MenuItem value="1024x1024">Square</MenuItem>
                      <MenuItem value="1024x1536">Portrait</MenuItem>
                      <MenuItem value="1536x1024">Landscape</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Quality</InputLabel>
                    <Select value={imageQuality} onChange={(e) => setImageQuality(e.target.value as any)} label="Quality">
                      <MenuItem value="low">Low ($0.01)</MenuItem>
                      <MenuItem value="medium">Medium ($0.07)</MenuItem>
                      <MenuItem value="high">High ($0.17)</MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
                <Button
                  size="small"
                  variant="contained"
                  color="secondary"
                  onClick={handleGenerateImage}
                  disabled={imageMutation.isPending}
                  startIcon={imageMutation.isPending ? <CircularProgress size={16} /> : <Creation />}
                >
                  {imageMutation.isPending ? 'Generating...' : 'Generate Image'}
                </Button>
              </Box>
            )}

            {/* Asset picker */}
            {showAssetPicker && (
              <Box
                sx={{
                  mt: 1.5,
                  maxHeight: 200,
                  overflowY: 'auto',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  p: 1,
                }}
              >
                <Grid container spacing={0.5}>
                  {assets
                    .filter((a) => (mediaType === 'reel' ? a.type === 'video' : true))
                    .map((asset) => {
                      const isSelected = selectedAssets.some((s) => s._id === asset._id);

                      return (
                        <Grid item xs={3} key={asset._id}>
                          <Box
                            onClick={() => {
                              if (isSelected) {
                                setSelectedAssets((prev) =>
                                  prev.filter((a) => a._id !== asset._id),
                                );
                              } else if (mediaType === 'carousel' || selectedAssets.length === 0) {
                                setSelectedAssets((prev) => [...prev, asset]);
                              } else {
                                setSelectedAssets([asset]);
                              }
                            }}
                            sx={{
                              width: '100%',
                              height: 60,
                              borderRadius: 0.5,
                              overflow: 'hidden',
                              cursor: 'pointer',
                              border: isSelected ? '2px solid' : '1px solid',
                              borderColor: isSelected ? 'primary.main' : 'divider',
                              opacity: isSelected ? 1 : 0.7,
                              '&:hover': { opacity: 1 },
                            }}
                          >
                            {asset.type === 'image' ? (
                              <Box
                                component="img"
                                src={asset.s3Url}
                                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  bgcolor: 'action.selected',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Typography variant="caption" sx={{ fontSize: 9 }}>
                                  {asset.name}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                        </Grid>
                      );
                    })}
                  {assets.length === 0 && (
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary" sx={{ p: 2 }}>
                        No assets. Upload some first.
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* AI Caption Generator */}
          <Grid item xs={12}>
            <Button
              size="small"
              variant={showAiPanel ? 'contained' : 'outlined'}
              startIcon={<AutoFix />}
              onClick={() => setShowAiPanel(!showAiPanel)}
              color="secondary"
            >
              AI Generate Caption
            </Button>

            {showAiPanel && (
              <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="What's this post about?"
                  placeholder="e.g. Weekend brunch special with live music"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  sx={{ mb: 1.5 }}
                />
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleGenerateCaption}
                  disabled={captionMutation.isPending}
                  startIcon={
                    captionMutation.isPending ? (
                      <CircularProgress size={16} />
                    ) : (
                      <AutoFix />
                    )
                  }
                >
                  {captionMutation.isPending ? 'Generating...' : 'Generate'}
                </Button>

                {/* Alternatives */}
                {aiAlternatives.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" fontWeight={600} sx={{ mb: 0.5, display: 'block' }}>
                      Alternatives (click to use):
                    </Typography>
                    {aiAlternatives.map((alt, i) => (
                      <Chip
                        key={i}
                        label={alt.length > 60 ? alt.slice(0, 60) + '...' : alt}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5, maxWidth: '100%' }}
                        onClick={() => setCaption(alt)}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Grid>

          {/* Caption */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Caption"
              placeholder="Write your caption or use AI Generate above..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              {caption.length} characters
            </Typography>
          </Grid>

          {/* Hashtags */}
          <Grid item xs={12}>
            <Autocomplete
              multiple
              freeSolo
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
                    color="primary"
                    variant="outlined"
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  label="Hashtags"
                  placeholder="Type and press Enter"
                />
              )}
            />
          </Grid>

          {/* Schedule */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              type="datetime-local"
              label="Schedule (optional)"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Instagram Preview */}
      {(caption || selectedAssets.length > 0) && (
        <>
          <Divider />
          <Box sx={{ p: 2, bgcolor: 'action.hover' }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              PREVIEW
            </Typography>
            <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
              {/* Account header */}
              <Stack direction="row" alignItems="center" gap={1} sx={{ p: 1 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ color: 'white', fontSize: 11, fontWeight: 700 }}>
                    {selectedAccount?.accountName?.[0]?.toUpperCase() ?? 'I'}
                  </Typography>
                </Box>
                <Typography variant="caption" fontWeight={700}>
                  {selectedAccount ? `@${selectedAccount.accountName}` : 'Select account'}
                </Typography>
              </Stack>

              {/* Image preview */}
              {selectedAssets.length > 0 && selectedAssets[0].type === 'image' && (
                <Box
                  component="img"
                  src={selectedAssets[0].s3Url}
                  sx={{ width: '100%', height: 200, objectFit: 'cover' }}
                />
              )}

              {/* Caption preview */}
              {caption && (
                <Box sx={{ p: 1.5 }}>
                  <Typography variant="body2" sx={{ fontSize: 12, whiteSpace: 'pre-wrap' }}>
                    <strong>{selectedAccount?.accountName ?? 'account'}</strong>{' '}
                    {caption}
                  </Typography>
                  {hashtags.length > 0 && (
                    <Typography variant="body2" color="primary.main" sx={{ fontSize: 11, mt: 0.5 }}>
                      {hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}
                    </Typography>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        </>
      )}

      {/* Action buttons */}
      <Box sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" gap={1.5}>
          <Button
            fullWidth
            variant="outlined"
            onClick={handleSaveDraft}
            disabled={createMutation.isPending}
          >
            Save Draft
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={handleSaveAndPublish}
            disabled={createMutation.isPending || !socialAccountId || !selectedAssets.length}
          >
            {createMutation.isPending ? 'Saving...' : 'Publish Now'}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}
