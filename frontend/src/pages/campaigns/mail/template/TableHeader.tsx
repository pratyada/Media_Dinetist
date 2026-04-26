// ** MUI Imports
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

// ** Icons Imports
import { ACL } from 'src/@core/utils/acl';
import { useAuth } from 'src/hooks/useAuth';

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
          disabled={!auth.user?.acls.includes(ACL.TEMPLATE.ADD)}
        >
          Add Template
        </Button>
      </Box>
    </Box>
  );
};

export default TableHeader;
