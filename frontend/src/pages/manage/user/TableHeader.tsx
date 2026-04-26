// ** MUI Imports
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useAuth } from 'src/hooks/useAuth';

// ** Icons Imports

interface TableHeaderProps {
  toggle: () => void;
}

const TableHeader = (props: TableHeaderProps) => {
  // ** Props
  const { toggle } = props;

  const auth = useAuth();

  return (
    <Box
      sx={{
        p: 5,
        pb: 3,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          sx={{ mb: 2 }}
          onClick={toggle}
          variant="contained"
          disabled={auth.user?.role !== 'admin'}
        >
          Add User
        </Button>
      </Box>
    </Box>
  );
};

export default TableHeader;
