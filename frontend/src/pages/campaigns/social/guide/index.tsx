import { Box, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material';
import { ACL } from 'src/@core/utils/acl';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box sx={{ mb: 4 }}>
    <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

const FlowStep = ({ step, title, desc }: { step: number; title: string; desc: string }) => (
  <Stack direction="row" gap={2} sx={{ mb: 1.5 }}>
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        bgcolor: 'primary.main',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 13,
        fontWeight: 700,
        flexShrink: 0,
        mt: 0.2,
      }}
    >
      {step}
    </Box>
    <Box>
      <Typography variant="body2" fontWeight={600}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {desc}
      </Typography>
    </Box>
  </Stack>
);

const ApiRow = ({
  name,
  purpose,
  status,
}: {
  name: string;
  purpose: string;
  status: 'active' | 'planned' | 'optional';
}) => (
  <Stack
    direction="row"
    justifyContent="space-between"
    alignItems="center"
    sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}
  >
    <Box>
      <Typography variant="body2" fontWeight={600}>
        {name}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {purpose}
      </Typography>
    </Box>
    <Chip
      label={status}
      size="small"
      color={status === 'active' ? 'success' : status === 'planned' ? 'warning' : 'default'}
    />
  </Stack>
);

const MarketingGuide = () => {
  return (
    <Card>
      <CardContent sx={{ maxWidth: 900, mx: 'auto', py: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>
          Marketing Content System
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Complete guide to the social media content management system — from content creation to
          automated Instagram posting.
        </Typography>

        <Divider sx={{ mb: 4 }} />

        {/* External APIs */}
        <Section title="External APIs & Integrations">
          <ApiRow
            name="Instagram Graph API (Meta/Facebook)"
            purpose="Post photos, carousels, reels to Instagram automatically"
            status="planned"
          />
          <ApiRow
            name="Claude API (Anthropic)"
            purpose="Generate captions, hashtags, content strategy, competitor analysis"
            status="active"
          />
          <ApiRow
            name="OpenAI API"
            purpose="Generate promotional images from text prompts (gpt-image-1)"
            status="planned"
          />
          <ApiRow
            name="Google Drive API"
            purpose="Pull photos/videos from shared Drive folder into asset library"
            status="planned"
          />
          <ApiRow
            name="AWS S3"
            purpose="Store all assets (uploaded, generated, synced)"
            status="active"
          />
          <ApiRow
            name="Stability AI"
            purpose="Generate short videos from images"
            status="optional"
          />
          <ApiRow
            name="Remotion"
            purpose="Programmatic video/image templates (Canva replacement)"
            status="optional"
          />
        </Section>

        {/* What Content is Generated */}
        <Section title="What Content is Generated?">
          <Stack gap={2}>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>
                Text (Captions + Hashtags) — via Claude AI
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Instagram captions with emojis, CTAs, storytelling. Hashtag sets mixing popular +
                niche hospitality tags. Best posting time suggestions. Alternative caption options (3
                variants per generation). Full month content calendar generation.
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>
                AI-Generated Images — via OpenAI
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Promotional graphics (offers, events, seasonal). Quote cards, menu highlights. These
                are design/graphic content — NOT your property photos.
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>
                Your Own Photos & Videos — from S3 or Phone
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Real property photos, guest moments, food shots, room tours. These are YOUR assets —
                AI adds captions and posts them. Upload from phone gallery, take a photo, or sync
                from Google Drive.
              </Typography>
            </Box>
          </Stack>
        </Section>

        {/* Content Flow */}
        <Section title="Content Flow — End to End">
          <Box
            sx={{
              bgcolor: 'action.hover',
              borderRadius: 2,
              p: 3,
              mb: 3,
              fontFamily: 'monospace',
              fontSize: 13,
              lineHeight: 1.8,
              whiteSpace: 'pre-wrap',
            }}
          >
            {`CONTENT SOURCES
  Phone Upload → S3
  Google Drive → Sync → S3
  AI Generated → S3

     ↓

ASSET LIBRARY (all media lives here)

     ↓

CREATE POST
  1. Pick media from asset library
  2. Write caption OR AI Generate
  3. Pick Instagram account
  4. Set schedule date/time
  5. Preview how it will look

     ↓

STATUS PIPELINE
  DRAFT → REVIEW → APPROVED → SCHEDULED → PUBLISHED
           ↕
      feedback + edits
      (loop until happy)

     ↓

ANALYTICS DASHBOARD
  Likes, comments, reach, follower growth
  Best performing posts, competitor benchmarks`}
          </Box>
        </Section>

        {/* Feedback & Modification Flow */}
        <Section title="Content Feedback & Modification">
          <FlowStep
            step={1}
            title="DRAFT — Creator writes post"
            desc="Creator picks media, writes or AI-generates caption, adds hashtags. Can self-edit freely."
          />
          <FlowStep
            step={2}
            title="REVIEW — Submitted for approval"
            desc="Manager sees post in Review queue. Can add notes ('change the CTA', 'use different photo'), reject back to draft, edit directly, or approve."
          />
          <FlowStep
            step={3}
            title="APPROVED — Ready to schedule"
            desc="Set a schedule time → moves to SCHEDULED. Or publish immediately → PUBLISHED."
          />
          <FlowStep
            step={4}
            title="SCHEDULED — Waiting for publish time"
            desc="Background queue picks up the post at the scheduled time and publishes to Instagram automatically."
          />
          <FlowStep
            step={5}
            title="PUBLISHED — Live on Instagram"
            desc="Post is live. Engagement metrics (likes, comments, reach) are tracked automatically."
          />
        </Section>

        {/* Instagram Posting */}
        <Section title="How Instagram Posting Works">
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            One-time setup (per account)
          </Typography>
          <FlowStep
            step={1}
            title="Connect Instagram"
            desc="Admin goes to Settings → Social Accounts → 'Connect Instagram'. Redirected to Facebook OAuth."
          />
          <FlowStep
            step={2}
            title="Grant permissions"
            desc="User logs into Facebook, grants: instagram_basic, instagram_content_publish, instagram_manage_insights."
          />
          <FlowStep
            step={3}
            title="Accounts discovered"
            desc="Backend finds all Instagram Business accounts linked to Facebook Pages. Saves access tokens (auto-refreshed every 60 days)."
          />

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Publishing a post
          </Typography>
          <FlowStep
            step={1}
            title="Get public S3 URL"
            desc="Generate a pre-signed URL for the image/video so Instagram can download it."
          />
          <FlowStep
            step={2}
            title="Create media container"
            desc="Call Instagram API with image URL + caption. Instagram processes the media."
          />
          <FlowStep
            step={3}
            title="Publish"
            desc="Once processing is complete, call publish endpoint. Post goes live. Takes ~5 seconds for images, 30-120 seconds for videos."
          />
        </Section>

        {/* Quick Post from Phone */}
        <Section title="Quick Post from Phone">
          <FlowStep
            step={1}
            title="Open on phone"
            desc="Navigate to Marketing → Social → Posts → '+Quick Post'"
          />
          <FlowStep
            step={2}
            title="Take or pick photo"
            desc="Camera opens or choose from gallery. Photo uploads to S3 immediately."
          />
          <FlowStep
            step={3}
            title="Add caption"
            desc="Write manually or tap 'AI Generate' for instant caption + hashtags."
          />
          <FlowStep
            step={4}
            title="Post"
            desc="Select Instagram account, tap 'Post Now'. Published in ~5 seconds."
          />
        </Section>

        {/* Auto-Post Pipeline */}
        <Section title="Automated Posting Pipeline (Coming Soon)">
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            For fully hands-off posting:
          </Typography>
          <FlowStep
            step={1}
            title="Upload to Google Drive"
            desc="Drop photos into your designated Drive folder."
          />
          <FlowStep
            step={2}
            title="Auto-sync"
            desc="System checks for new files every 5 minutes, downloads to S3."
          />
          <FlowStep
            step={3}
            title="AI generates caption"
            desc="Claude analyzes the image and creates a caption matching your brand voice."
          />
          <FlowStep
            step={4}
            title="Auto-schedule & post"
            desc="Post is scheduled for the next optimal time slot. Published automatically."
          />
        </Section>

        {/* Build Status */}
        <Section title="Build Status">
          <Stack gap={1}>
            {[
              { name: 'Asset Library (upload, browse, delete)', status: 'active' as const },
              { name: 'Content Calendar (monthly view)', status: 'active' as const },
              { name: 'Posts Manager (CRUD, status filters)', status: 'active' as const },
              { name: 'AI Caption Generation (Claude)', status: 'active' as const },
              { name: 'Social Account OAuth (Instagram)', status: 'active' as const },
              { name: 'Instagram Publishing Pipeline', status: 'planned' as const },
              { name: 'Scheduled Post Queue', status: 'planned' as const },
              { name: 'AI Image Generation (OpenAI)', status: 'planned' as const },
              { name: 'Google Drive Sync', status: 'planned' as const },
              { name: 'Quick Post (phone-friendly)', status: 'planned' as const },
              { name: 'Review & Feedback Flow UI', status: 'planned' as const },
              { name: 'Analytics Dashboard', status: 'planned' as const },
              { name: 'Remotion Creative Builder', status: 'optional' as const },
              { name: 'Auto-Post Pipeline', status: 'optional' as const },
              { name: 'Competitor Analysis', status: 'optional' as const },
            ].map((item) => (
              <Stack
                key={item.name}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="body2">{item.name}</Typography>
                <Chip
                  label={item.status === 'active' ? 'Built' : item.status === 'planned' ? 'Next' : 'Later'}
                  size="small"
                  color={item.status === 'active' ? 'success' : item.status === 'planned' ? 'warning' : 'default'}
                />
              </Stack>
            ))}
          </Stack>
        </Section>
      </CardContent>
    </Card>
  );
};

MarketingGuide.acl = [ACL.CONTENT.READ];

export default MarketingGuide;
