import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Collapse,
  Divider,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ACL } from 'src/@core/utils/acl';
import { useAuth } from 'src/hooks/useAuth';
import useFetchSocialAccounts, {
  ISocialAccount,
} from 'src/hooks/query/social-account/useFetchSocialAccounts';
import useUpdateSocialAccount from 'src/hooks/mutation/social-account/useUpdateSocialAccount';
import { ChevronDown, ChevronUp, Instagram } from 'mdi-material-ui';

const TONE_OPTIONS = [
  'Warm & cozy',
  'Luxurious & premium',
  'Fun & casual',
  'Professional & elegant',
  'Rustic & earthy',
  'Modern & minimal',
  'Vibrant & energetic',
];

const THEME_OPTIONS = [
  'Minimalist',
  'Vibrant & colorful',
  'Earthy & natural',
  'Dark & moody',
  'Bright & airy',
  'Vintage',
  'Bold & modern',
];

const AccountCard = ({
  account,
  onSave,
}: {
  account: ISocialAccount;
  onSave: () => void;
}) => {
  const auth = useAuth();
  const [expanded, setExpanded] = useState(false);
  const updateMutation = useUpdateSocialAccount();

  const [label, setLabel] = useState(account.label ?? '');
  const [description, setDescription] = useState(account.description ?? '');
  const [tone, setTone] = useState(account.tone ?? '');
  const [theme, setTheme] = useState(account.theme ?? '');
  const [contentTemplate, setContentTemplate] = useState(account.contentTemplate ?? '');
  const [targetAudience, setTargetAudience] = useState(account.targetAudience ?? '');
  const [defaultHashtags, setDefaultHashtags] = useState<string[]>(account.defaultHashtags ?? []);
  const [brandVoice, setBrandVoice] = useState(account.brandVoice ?? '');

  const handleSave = () => {
    updateMutation.mutate({
      id: account._id,
      data: {
        label,
        description,
        tone,
        theme,
        contentTemplate,
        targetAudience,
        defaultHashtags,
        brandVoice,
      },
      onSuccess: () => {
        toast.success(`${account.accountName} brand config saved`);
        onSave();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message ?? 'Save failed');
      },
    });
  };

  const canEdit = auth.user?.acls.includes(ACL.SOCIAL_ACCOUNT.UPDATE);

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 2,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <Instagram sx={{ color: '#E1306C', mr: 1.5, fontSize: 28 }} />
        <Box sx={{ flex: 1 }}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography variant="subtitle1" fontWeight={700}>
              @{account.accountName}
            </Typography>
            {account.label && (
              <Chip label={account.label} size="small" color="primary" variant="outlined" />
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {account.description || 'No description set — click to configure brand identity'}
          </Typography>
        </Box>
        <Chip
          label={account.status}
          size="small"
          color={account.status === 'active' ? 'success' : account.status === 'expired' ? 'error' : 'default'}
          sx={{ mr: 1 }}
        />
        <IconButton size="small">
          {expanded ? <ChevronUp /> : <ChevronDown />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Divider />
        <Box sx={{ p: 3 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
            Brand Identity & Content Config
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Label (internal name)"
                placeholder="e.g. Cafe, Banquet, Hotel"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                disabled={!canEdit}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Target Audience"
                placeholder="e.g. Couples 25-40, Families, Corporate travelers"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                disabled={!canEdit}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Description"
                placeholder="What is this account about? This helps AI generate better content."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                rows={2}
                disabled={!canEdit}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Autocomplete
                freeSolo
                options={TONE_OPTIONS}
                value={tone}
                onInputChange={(_, v) => setTone(v)}
                disabled={!canEdit}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    label="Tone"
                    placeholder="e.g. Warm & cozy"
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Autocomplete
                freeSolo
                options={THEME_OPTIONS}
                value={theme}
                onInputChange={(_, v) => setTheme(v)}
                disabled={!canEdit}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    label="Visual Theme"
                    placeholder="e.g. Minimalist"
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Caption Template / Style"
                placeholder="e.g. Start with a hook question, include a CTA at the end, use 3-5 emojis"
                value={contentTemplate}
                onChange={(e) => setContentTemplate(e.target.value)}
                multiline
                rows={2}
                disabled={!canEdit}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Brand Voice"
                placeholder="e.g. We speak like a friend recommending their favorite hidden gem. Never corporate. Use local Dehradun references."
                value={brandVoice}
                onChange={(e) => setBrandVoice(e.target.value)}
                multiline
                rows={3}
                disabled={!canEdit}
              />
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                freeSolo
                options={[]}
                value={defaultHashtags}
                onChange={(_, v) => setDefaultHashtags(v)}
                disabled={!canEdit}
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
                  <TextField
                    {...params}
                    size="small"
                    label="Default Hashtags (always included)"
                    placeholder="Type and press Enter"
                  />
                )}
              />
            </Grid>
          </Grid>

          {canEdit && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleSave}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Brand Config'}
              </Button>
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
};

const SocialAccounts = () => {
  const auth = useAuth();
  const { data: accounts = [], refetch } = useFetchSocialAccounts();

  return (
    <Card>
      <CardHeader
        title={
          <Grid container justifyContent="space-between" alignItems="center">
            <Grid item>
              <Typography variant="h6">Instagram Accounts</Typography>
              <Typography variant="body2" color="text.secondary">
                Connect multiple accounts and configure brand identity for each. AI will use this to
                generate tailored content.
              </Typography>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                disabled={!auth.user?.acls.includes(ACL.SOCIAL_ACCOUNT.ADD)}
                startIcon={<Instagram />}
              >
                + Connect Account
              </Button>
            </Grid>
          </Grid>
        }
      />
      <CardContent>
        {accounts.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Instagram sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No Instagram accounts connected yet.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Connect your Instagram Business accounts to start creating and posting content.
            </Typography>
          </Box>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {accounts.length} account{accounts.length !== 1 ? 's' : ''} connected. Expand each to
              configure its brand identity, tone, theme, and default hashtags.
            </Typography>
            {accounts.map((account) => (
              <AccountCard key={account._id} account={account} onSave={() => refetch()} />
            ))}
          </>
        )}
      </CardContent>
    </Card>
  );
};

SocialAccounts.acl = [ACL.SOCIAL_ACCOUNT.READ];

export default SocialAccounts;
