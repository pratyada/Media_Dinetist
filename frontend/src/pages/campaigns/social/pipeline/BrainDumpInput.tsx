import { Box, IconButton, TextField } from '@mui/material';
import { Send } from 'mdi-material-ui';
import { useState } from 'react';
import toast from 'react-hot-toast';
import useCreateBrainDump from 'src/hooks/mutation/content/useCreateBrainDump';

interface BrainDumpInputProps {
  onSuccess: () => void;
}

const BrainDumpInput = ({ onSuccess }: BrainDumpInputProps) => {
  const [value, setValue] = useState('');
  const mutation = useCreateBrainDump();

  const handleSubmit = () => {
    const brief = value.trim();
    if (!brief) return;

    mutation.mutate({
      data: { brief },
      onSuccess: () => {
        setValue('');
        onSuccess();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to create');
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Box sx={{ p: 1, bgcolor: 'background.paper', borderRadius: 1, mb: 1 }}>
      <TextField
        fullWidth
        multiline
        maxRows={3}
        size="small"
        placeholder="Quick brain dump... (Enter to save)"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={mutation.isPending}
        InputProps={{
          endAdornment: (
            <IconButton
              size="small"
              onClick={handleSubmit}
              disabled={!value.trim() || mutation.isPending}
              color="primary"
            >
              <Send fontSize="small" />
            </IconButton>
          ),
          sx: { fontSize: '0.85rem' },
        }}
      />
    </Box>
  );
};

export default BrainDumpInput;
