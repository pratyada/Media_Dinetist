import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';

interface PipelineFiltersProps {
  format: string;
  platform: string;
  search: string;
  onFormatChange: (value: string) => void;
  onPlatformChange: (value: string) => void;
  onSearchChange: (value: string) => void;
}

const FORMATS = [
  { value: '', label: 'All Formats' },
  { value: 'reel', label: 'Reel' },
  { value: 'carousel', label: 'Carousel' },
  { value: 'story', label: 'Story' },
  { value: 'single_post', label: 'Single Post' },
  { value: 'thread', label: 'Thread' },
  { value: 'poll', label: 'Poll' },
  { value: 'email', label: 'Email' },
];

const PLATFORMS = [
  { value: '', label: 'All Platforms' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

const PipelineFilters = ({
  format,
  platform,
  search,
  onFormatChange,
  onPlatformChange,
  onSearchChange,
}: PipelineFiltersProps) => {
  return (
    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
      <TextField
        size="small"
        placeholder="Search pipeline..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{ minWidth: 200 }}
      />

      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel>Format</InputLabel>
        <Select
          value={format}
          label="Format"
          onChange={(e) => onFormatChange(e.target.value)}
        >
          {FORMATS.map((f) => (
            <MenuItem key={f.value} value={f.value}>
              {f.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel>Platform</InputLabel>
        <Select
          value={platform}
          label="Platform"
          onChange={(e) => onPlatformChange(e.target.value)}
        >
          {PLATFORMS.map((p) => (
            <MenuItem key={p.value} value={p.value}>
              {p.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );
};

export default PipelineFilters;
